import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAID_STATUSES = new Set(["paid", "completed", "succeeded", "success"]);

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function readPath(source: unknown, path: string[]): unknown {
  let current: unknown = source;
  for (const key of path) {
    const record = asRecord(current);
    if (!record) return null;
    current = record[key];
  }
  return current;
}

function readString(source: unknown, paths: string[][]): string | null {
  for (const path of paths) {
    const value = readPath(source, path);
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function constantTimeEquals(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function extractSecret(request: Request) {
  const authorization = request.headers.get("authorization") || "";
  if (authorization.toLowerCase().startsWith("bearer ")) {
    return authorization.slice(7).trim();
  }
  return (
    request.headers.get("x-saaspay-signature")?.trim() ||
    request.headers.get("x-webhook-secret")?.trim() ||
    ""
  );
}

function isMissingColumn(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /column .* does not exist|could not find the '.*' column/i.test(error.message || "")
  );
}

async function findUserByEmail(admin: SupabaseClient, email: string) {
  const target = email.toLowerCase();
  const perPage = 1000;

  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const users = data?.users ?? [];
    const match = users.find((user) => (user.email || "").toLowerCase() === target);
    if (match) return match;
    if (users.length < perPage) break;
  }

  return null;
}

export async function POST(request: Request) {
  const secret = process.env.SAASPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "Webhook SaasPay non configuré." },
      { status: 500 }
    );
  }

  const provided = extractSecret(request);
  if (!provided || !constantTimeEquals(provided, secret)) {
    return NextResponse.json({ ok: false, error: "Signature invalide." }, { status: 401 });
  }

  let payload: JsonRecord;
  try {
    const parsed = await request.json();
    const record = asRecord(parsed);
    if (!record) throw new Error("Payload invalide");
    payload = record;
  } catch {
    return NextResponse.json({ ok: false, error: "Payload JSON invalide." }, { status: 400 });
  }

  const email = readString(payload, [
    ["customer_email"],
    ["email"],
    ["buyer", "email"],
    ["data", "customer", "email"],
    ["data", "customer_email"],
    ["data", "buyer", "email"],
    ["data", "email"],
    ["customer", "email"]
  ]);

  const rawStatus = readString(payload, [
    ["status"],
    ["payment_status"],
    ["data", "status"],
    ["data", "payment_status"],
    ["event"],
    ["type"]
  ]);

  const reference = readString(payload, [
    ["reference"],
    ["transaction_reference"],
    ["transaction_id"],
    ["id"],
    ["data", "reference"],
    ["data", "transaction_reference"],
    ["data", "transaction_id"],
    ["data", "id"]
  ]);

  if (!email || !rawStatus) {
    return NextResponse.json(
      { ok: false, error: "Payload incomplet : e-mail ou statut manquant." },
      { status: 400 }
    );
  }

  const normalizedStatus = rawStatus.toLowerCase();
  const statusKey = normalizedStatus.includes(".")
    ? normalizedStatus.split(".").pop() || normalizedStatus
    : normalizedStatus;

  if (!PAID_STATUSES.has(statusKey)) {
    return NextResponse.json({
      ok: true,
      processed: false,
      reason: "payment_not_confirmed",
      status: rawStatus
    });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { ok: false, error: "Configuration Supabase Admin manquante." },
      { status: 500 }
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  try {
    const user = await findUserByEmail(admin, email);
    if (!user) {
      return NextResponse.json({
        ok: true,
        processed: false,
        reason: "user_not_found",
        email
      });
    }

    const update: JsonRecord = { is_pro: true };
    if (reference) update.last_payment_ref = reference;
    update.pro_since = new Date().toISOString();

    let { data: rows, error: updateError } = await admin
      .from("workspaces")
      .update(update)
      .eq("owner_id", user.id)
      .select("id");

    // Les colonnes pro_since / last_payment_ref peuvent ne pas exister selon la migration.
    if (isMissingColumn(updateError)) {
      const minimal = await admin
        .from("workspaces")
        .update({ is_pro: true })
        .eq("owner_id", user.id)
        .select("id");
      rows = minimal.data;
      updateError = minimal.error;
    }

    if (updateError) {
      return NextResponse.json(
        { ok: false, error: "Mise à jour de l’espace impossible.", details: updateError.message },
        { status: 500 }
      );
    }

    const workspace = rows?.[0];
    if (!workspace) {
      return NextResponse.json({
        ok: true,
        processed: false,
        reason: "workspace_not_found",
        user_id: user.id
      });
    }

    return NextResponse.json({
      ok: true,
      processed: true,
      user_id: user.id,
      workspace_id: workspace.id,
      transaction_ref: reference
    });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Erreur inconnue";
    return NextResponse.json(
      { ok: false, error: "Traitement du webhook impossible.", details: message },
      { status: 500 }
    );
  }
}
