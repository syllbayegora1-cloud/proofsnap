"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const { data, error: signUpError } = await createClient().auth.signUp({
      email,
      password,
      options: { data: { workspace_name: name, full_name: name } }
    });
    if (signUpError) {
      setError(signUpError.message);
      setBusy(false);
      return;
    }
    if (data.session) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }
    setMessage("Compte créé. Vérifiez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous.");
    setBusy(false);
  }

  return (
    <form className="auth-form" onSubmit={submit} aria-busy={busy}>
      <div className="field">
        <label htmlFor="signup-name">Nom de votre activité</label>
        <input
          id="signup-name"
          required
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex. Boutique Awa"
          autoComplete="organization"
        />
      </div>
      <div className="field">
        <label htmlFor="signup-email">E-mail</label>
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="signup-password">Mot de passe</label>
        <input
          id="signup-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="8 caractères minimum"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <span className="field-hint">Utilisez au moins 8 caractères.</span>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <button className="button button-primary button-full" disabled={busy}>
        {busy ? <><Loader2 className="spin" size={16} aria-hidden="true" /> Création…</> : "Créer mon espace gratuit"}
      </button>
      <p className="field-hint" style={{ textAlign: "center", marginTop: 12 }}>
        En créant un compte, vous acceptez de recevoir les e-mails essentiels liés à votre espace.
      </p>
    </form>
  );
}
