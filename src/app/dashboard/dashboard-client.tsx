"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/utils";
import { Brand } from "@/components/brand";
import { TestimonialCard } from "@/components/testimonial/testimonial-card";
import type { Testimonial, Workspace } from "@/types/database";

export function DashboardClient({workspace,testimonials,email}:{workspace:Workspace;testimonials:Testimonial[];email:string}){
 const [items,setItems]=useState(testimonials);const [copied,setCopied]=useState(false);const [error,setError]=useState("");const router=useRouter();const link=publicUrl(workspace.slug);
 async function copy(){await navigator.clipboard.writeText(link);setCopied(true);setTimeout(()=>setCopied(false),1800);}
 async function status(id:string,next:"approved"|"hidden"){setError("");const {error}=await createClient().from("testimonials").update({status:next}).eq("id",id);if(error){setError(error.message);return;}setItems(old=>old.map(x=>x.id===id?{...x,status:next}:x));}
 async function logout(){await createClient().auth.signOut();router.replace("/");router.refresh();}
 const pending=items.filter(x=>x.status==="pending");const approved=items.filter(x=>x.status==="approved");
 return <><header className="container nav"><Brand/><div className="nav-links"><span>{email}</span><button className="button button-quiet" onClick={logout}>Déconnexion</button></div></header><main className="container dashboard"><div className="dashboard-head"><div><h1>{workspace.name}</h1><p className="muted" style={{margin:0}}>Votre espace de témoignages</p></div><button className="button button-green" onClick={()=>router.refresh()}>Actualiser</button></div><section className="panel"><h3 style={{marginTop:0}}>Votre lien de collecte</h3><p className="muted">Partagez ce lien à vos clients pour recevoir leurs avis.</p><div className="linkbox"><code>{link}</code><button className="button button-green" onClick={copy}>{copied?"Copié !":"Copier"}</button></div></section><div className="stats"><div className="stat"><strong>{items.length}</strong><span>Total témoignages</span></div><div className="stat"><strong>{pending.length}</strong><span>En attente</span></div><div className="stat"><strong>{approved.length}</strong><span>Approuvés</span></div></div>{error&&<p className="error">{error}</p>}<h2 style={{fontSize:22}}>À modérer ({pending.length})</h2>{pending.length===0?<div className="panel empty">Aucun nouveau témoignage pour le moment.</div>:<div className="list">{pending.map(item=><TestimonialCard key={item.id} item={item} editable onStatus={s=>status(item.id,s)}/>)}</div>}<h2 style={{fontSize:22,marginTop:34}}>Témoignages approuvés ({approved.length})</h2>{approved.length===0?<div className="panel empty">Les témoignages approuvés apparaîtront ici.</div>:<div className="list">{approved.map(item=><TestimonialCard key={item.id} item={item}/>)}</div>}</main></>;
}
