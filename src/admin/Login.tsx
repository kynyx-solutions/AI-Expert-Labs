import { useState, type FormEvent } from "react";
import { useAuth } from "./lib/auth";
import { Button, ErrorNote, Field, Input } from "./ui";

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{
        background:
          "radial-gradient(1000px 520px at 75% -10%, rgba(99,102,241,0.25), transparent 60%), radial-gradient(800px 460px at 0 100%, rgba(249,115,22,0.18), transparent 60%), #050816",
      }}
    >
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-8 shadow-2xl">
        <img src="/logo.png" alt="AIxperts Labs" className="mx-auto mb-4 h-14 object-contain" />
        <h1 className="text-center font-display text-2xl font-semibold text-ink">Admin login</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Enquiries, enrollments and certificates</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email">
            <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <ErrorNote text={error} />
          <Button type="submit" variant="brand" disabled={busy} className="w-full">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
