import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Brand } from "@/components/brand";
import { PublicTestimonialForm } from "./testimonial-form";

export default async function PublicReviewPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const supabase=await createClient();
  const {data,error}=await supabase.rpc("get_public_workspace_by_slug",{requested_slug:slug});
  const workspace=data?.[0];
  if(error||!workspace) notFound();
  return <main className="public-shell"><div className="container"><div style={{textAlign:"center"}}><Brand/></div><header className="public-head"><span className="eyebrow">VOTRE AVIS COMPTE</span><h1>Comment s’est passée votre expérience avec {workspace.name} ?</h1><p>Votre retour aide cette activité à s’améliorer et permet à d’autres personnes de faire leur choix.</p></header><PublicTestimonialForm workspaceId={workspace.id}/><p style={{textAlign:"center",color:"var(--muted)",fontSize:12,marginTop:22}}>Propulsé par ProofSnap</p></div></main>;
}
