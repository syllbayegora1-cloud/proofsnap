"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export function LoginForm(){
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const {error}=await createClient().auth.signInWithPassword({email,password});if(error){setError(error.message);setBusy(false);return;}router.replace("/dashboard");router.refresh();}
  return <form onSubmit={submit}><div className="field"><label>E-mail</label><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label>Mot de passe</label><input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></div>{error&&<p className="error">{error}</p>}<button className="button button-green full" disabled={busy}>{busy?"Connexion…":"Se connecter"}</button><p className="muted" style={{fontSize:13}}>Pas encore de compte ? <Link href="/signup" style={{color:"var(--green)",fontWeight:700}}>Créer un compte</Link></p></form>
}
