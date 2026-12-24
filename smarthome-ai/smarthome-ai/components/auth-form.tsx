"use client";
import { Fingerprint } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/lib/client/auth";
import { Logo, ThemeToggle } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "register" | "reset" }) {
  const auth = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", phone: "", code: "" });
  const [otp, setOtp] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: "" });
  const [busy, setBusy] = useState(false);
  const on = (k: keyof typeof f) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }) });

  useEffect(() => { if (auth.ready && auth.user && mode !== "reset") router.replace("/dashboard"); }, [auth.ready, auth.user, mode, router]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMsg({ text: "" });
    try { await fn(); } catch (e) { setMsg({ text: (e as Error).message.replace("Firebase: ", ""), bad: true }); }
    setBusy(false);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (otp) {
        if (sent === null) {
          const demoCode = await auth.sendCode(f.phone.replace(/\s/g, ""));
          setSent(demoCode ?? "");
          setMsg({ text: demoCode ? `Demo mode sends no SMS. Your code is ${demoCode}` : "We texted you a 6-digit code." });
        } else await auth.confirmCode(f.code);
      } else if (mode === "login") await auth.login(f.email, f.password);
      else if (mode === "register") await auth.register(f.name, f.email, f.password);
      else { await auth.reset(f.email); setMsg({ text: "If that account exists, a reset link is on its way." }); }
    });
  };
  const title = { login: "Welcome home", register: "Create your account", reset: "Reset your password" }[mode];

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-6">
      <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
      <div className="glass my-auto p-6 sm:p-8">
        <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
        <form onSubmit={submit} className="space-y-3">
          {otp ? (
            <>
              <input className="field" type="tel" autoComplete="tel" placeholder="Phone, e.g. +263771234567" aria-label="Phone number" required disabled={sent !== null} {...on("phone")} />
              {sent !== null && <input className="field tracking-widest" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit code" aria-label="Verification code" required {...on("code")} />}
            </>
          ) : (
            <>
              {mode === "register" && <input className="field" placeholder="Name" aria-label="Name" autoComplete="name" required {...on("name")} />}
              <input className="field" type="email" placeholder="Email" aria-label="Email" autoComplete="email" required {...on("email")} />
              {mode !== "reset" && <input className="field" type="password" placeholder="Password" aria-label="Password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 8 : undefined} required {...on("password")} />}
            </>
          )}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait" : otp ? (sent === null ? "Send code" : "Verify code") : { login: "Sign in", register: "Create account", reset: "Send reset link" }[mode]}</button>
        </form>
        <p role="status" className={`mt-3 text-sm ${msg.bad ? "text-bad" : "text-muted"}`}>{msg.text}</p>
        <div id="recaptcha" />

        {mode !== "reset" && (
          <div className="mt-3 grid gap-2">
            <button className="btn" onClick={() => run(auth.google)} disabled={busy}>Continue with Google</button>
            <button className="btn" onClick={() => { setOtp(!otp); setSent(null); setMsg({ text: "" }); }}>{otp ? "Use email and password" : "Use a phone code"}</button>
            {mode === "login" && <button className="btn" onClick={() => run(auth.passkeyLogin)} disabled={busy}><Fingerprint size={16} />Sign in with biometrics</button>}
            {auth.demo && <button className="btn" onClick={() => { auth.enterDemo(); router.push("/dashboard"); }}>Explore the demo home</button>}
          </div>
        )}
        <p className="mt-5 flex justify-between gap-3 text-sm text-muted">
          {mode === "login" ? <><Link className="underline" href="/reset">Forgot password?</Link><Link className="underline" href="/register">Create account</Link></> : <Link className="underline" href="/login">Back to sign in</Link>}
        </p>
        {auth.demo && <p className="mt-4 text-xs text-muted">Demo mode: accounts stay in this browser and are not secure. Don't use a real password.</p>}
      </div>
    </div>
  );
}
