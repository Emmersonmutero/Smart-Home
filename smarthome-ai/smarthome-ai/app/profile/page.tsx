"use client";
import { Fingerprint } from "lucide-react";
import { useState, type FormEvent } from "react";
import { InstallButton } from "@/components/install";
import { Shell } from "@/components/shell";
import { Card, Stagger } from "@/components/ui";
import { useAuth } from "@/lib/client/auth";
import { useHome } from "@/lib/client/home";
import { enablePush } from "@/lib/client/push";
import type { Role } from "@/lib/core/types";

function Profile() {
  const { user, demo, token, updateProfile, addPasskey, setDemoRole, reset } = useAuth();
  const { role, toast } = useHome();
  const [name, setName] = useState(user!.name);
  const [file, setFile] = useState<File>();
  const attempt = (fn: () => Promise<unknown>, done?: string) => async () => {
    try { const r = await fn(); toast(done ?? String(r)); } catch (e) { toast((e as Error).message, "error"); }
  };
  return (
    <Stagger className="grid max-w-3xl items-start gap-4 md:grid-cols-2">
      <Card title="Your details">
        <form className="space-y-3" onSubmit={(e: FormEvent) => { e.preventDefault(); attempt(() => updateProfile(name, file), "Profile saved")(); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {user!.photo ? <img src={user!.photo} alt="" className="size-20 rounded-full object-cover" /> : <span className="grid size-20 place-items-center rounded-full bg-accent/20 font-display text-2xl">{user!.name.slice(0, 1).toUpperCase()}</span>}
          <label className="block text-sm text-muted">Photo<input type="file" accept="image/*" className="field mt-1 text-sm" onChange={(e) => setFile(e.target.files?.[0])} /></label>
          <label className="block text-sm text-muted">Name<input className="field mt-1" required value={name} onChange={(e) => setName(e.target.value)} /></label>
          <p className="text-sm text-muted">{user!.email}</p>
          <button className="btn btn-primary">Save profile</button>
        </form>
      </Card>
      <div className="space-y-4">
        <Card title="Sign-in and alerts">
          <div className="grid gap-2">
            <button className="btn" onClick={attempt(addPasskey, "Biometric sign-in added")}><Fingerprint size={16} />Add biometric sign-in</button>
            <button className="btn" onClick={attempt(() => enablePush(token))}>Turn on notifications</button>
            <InstallButton />
            {!demo && <button className="btn" onClick={attempt(() => reset(user!.email), "Reset link sent")}>Change password by email</button>}
          </div>
          <p className="mt-3 text-sm text-muted">Biometric sign-in uses a passkey. Your fingerprint or face never leaves your device.</p>
        </Card>
        {demo && (
          <Card title="Preview access levels">
            <div className="flex gap-2" role="group" aria-label="Demo role">{(["owner", "family", "guest"] as Role[]).map((r) => <button key={r} aria-pressed={role === r} className={`btn flex-1 capitalize ${role === r ? "btn-primary" : ""}`} onClick={() => setDemoRole(r)}>{r}</button>)}</div>
            <p className="mt-3 text-sm text-muted">Demo only. With Firebase, the owner assigns roles.</p>
          </Card>
        )}
      </div>
    </Stagger>
  );
}
export default function Page() { return <Shell title="Profile"><Profile /></Shell>; }
