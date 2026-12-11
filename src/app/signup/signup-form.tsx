"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { makeSlug } from "@/lib/utils";
export function SignupForm(){
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setMessage("");const supabase=createClient();const {data,error}=await supabase.auth.signUp({email,password,options:{data:{workspace_name:name,full_name:name}}});if(error){setError(error.message);setBusy(false);return;}if(data.session){router.replace("/dashboard");router.refresh();}else{setMessage("Compte créé. Vérifiez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous.");setBusy(false);}}
  return <form onSubmit={submit}><div className="field"><label>Nom de votre activité</label><input required maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="Ex. Boutique Awa"/></div><div className="field"><label>E-mail</label><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Mot de passe (8 caractères minimum)</label><input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></div>{error&&<p className="error">{error}</p>}{message&&<p className="success">{message}</p>}<button className="button button-green full" disabled={busy}>{busy?"Création…":"Créer mon espace"}</button><p className="muted" style={{fontSize:13}}>Déjà inscrit ? <Link href="/login" style={{color:"var(--green)",fontWeight:700}}>Connexion</Link></p></form>
}
