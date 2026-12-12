import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { proCheckoutUrl } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Retourne le lien de checkout SaasPay avec l'e-mail de l'utilisateur connecté,
 * sans embarquer le client Supabase dans le bundle de la landing page.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const url = proCheckoutUrl(user?.email ?? null);
  return NextResponse.json(
    { url: url || null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
