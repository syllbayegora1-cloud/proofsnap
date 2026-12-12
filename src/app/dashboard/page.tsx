import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Tableau de bord",
  robots: { index: false, follow: false }
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!workspace) {
    return (
      <main className="container dash-shell">
        <div className="panel" style={{ maxWidth: 560, margin: "60px auto", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.6rem", marginBottom: 10 }}>Votre espace se prépare</h1>
          <p className="muted">
            Votre espace n’a pas encore été créé. Vérifiez le déclencheur SQL dans Supabase,
            puis rechargez cette page.
          </p>
        </div>
      </main>
    );
  }

  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("workspace_id", workspace.id)
    .order("created_at", { ascending: false });

  return (
    <DashboardClient
      workspace={workspace}
      testimonials={testimonials || []}
      email={user.email || ""}
    />
  );
}
