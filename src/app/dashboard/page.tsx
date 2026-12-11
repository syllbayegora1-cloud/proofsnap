import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";
export default async function DashboardPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:workspace}=await supabase.from("workspaces").select("*").eq("owner_id",user.id).maybeSingle();
 if(!workspace)return <main className="container dashboard"><h1>Espace en préparation</h1><p className="muted">Votre espace n’a pas encore été créé. Vérifiez le déclencheur SQL dans Supabase.</p></main>;
 const {data:testimonials}=await supabase.from("testimonials").select("*").eq("workspace_id",workspace.id).order("created_at",{ascending:false});
 return <DashboardClient workspace={workspace} testimonials={testimonials||[]} email={user.email||""}/>;
}
