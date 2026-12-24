"use client";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onIdTokenChanged, RecaptchaVerifier, sendEmailVerification, sendPasswordResetEmail,
  signInWithCustomToken, signInWithEmailAndPassword, signInWithPhoneNumber, signInWithPopup, signOut, updateProfile as fbUpdate, type ConfirmationResult,
} from "firebase/auth";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Role } from "../core/types";
import { DEMO, GATEWAY_URL } from "./env";
import { fbAuth, fbStorage } from "./firebase";

export interface User { uid: string; name: string; email: string; photo?: string; role: Role; verified: boolean }
interface Auth {
  user: User | null; ready: boolean; demo: boolean;
  token: () => Promise<string>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  google: () => Promise<void>;
  sendCode: (phone: string) => Promise<string | null>;
  confirmCode: (code: string) => Promise<void>;
  reset: (email: string) => Promise<void>;
  enterDemo: () => void;
  addPasskey: () => Promise<void>;
  passkeyLogin: () => Promise<void>;
  updateProfile: (name: string, photo?: File) => Promise<void>;
  setDemoRole: (role: Role) => void;
  logout: () => Promise<void>;
}
const Ctx = createContext<Auth | null>(null);
export const useAuth = () => useContext(Ctx)!;

const read = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key) ?? "") as T; } catch { return fallback; } };
const write = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };
const hash = async (s: string) => {
  if (!crypto.subtle) return `plain:${s.length}:${btoa(encodeURIComponent(s))}`; // non-secure origin, demo only
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
};
const api = async (path: string, body: unknown, token?: string) => {
  if (!GATEWAY_URL) throw new Error("Passkeys need the gateway to be running");
  const res = await fetch(GATEWAY_URL + path, { method: "POST", headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) })
    .catch(() => { throw new Error("Can't reach the gateway"); });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const phone = useRef<{ result?: ConfirmationResult; code?: string; number?: string; recaptcha?: RecaptchaVerifier }>({});
  const passkeyToken = useRef<string | null>(null);

  useEffect(() => {
    if (DEMO) { passkeyToken.current = read("shai.passkeyToken", null); setUser(read<User | null>("shai.user", null)); setReady(true); return; }
    return onIdTokenChanged(fbAuth(), (u) => {
      // The real role is assigned by the gateway; "guest" is the safe default until it answers.
      setUser(u && { uid: u.uid, name: u.displayName ?? u.email ?? u.phoneNumber ?? "Member", email: u.email ?? u.phoneNumber ?? "", photo: u.photoURL ?? undefined, role: GATEWAY_URL ? "guest" : "owner", verified: u.emailVerified || !!u.phoneNumber });
      setReady(true);
    });
  }, []);

  const value = useMemo<Auth>(() => {
    const signIn = (u: User | null) => { setUser(u); write("shai.user", u); if (!u) { passkeyToken.current = null; write("shai.passkeyToken", null); } };
    const demoUser = (name: string, email: string): User => ({ uid: email, name, email, role: "owner", verified: true });
    const token = async () => {
      if (!DEMO) return (await fbAuth().currentUser?.getIdToken()) ?? "";
      const u = read<User | null>("shai.user", null);
      return passkeyToken.current ?? (u ? `demo:${u.role}:${encodeURIComponent(u.name)}` : "");
    };
    return {
      user, ready, demo: DEMO, token,
      enterDemo: () => signIn(demoUser("Alex", "alex@demo.home")),
      async login(email, password) {
        if (!DEMO) return void (await signInWithEmailAndPassword(fbAuth(), email, password));
        const acc = read<Record<string, { name: string; pass: string }>>("shai.accounts", {})[email.toLowerCase()];
        if (!acc || acc.pass !== (await hash(password))) throw new Error("Email or password is incorrect");
        signIn(demoUser(acc.name, email.toLowerCase()));
      },
      async register(name, email, password) {
        if (password.length < 8) throw new Error("Use at least 8 characters");
        if (!DEMO) {
          const { user: u } = await createUserWithEmailAndPassword(fbAuth(), email, password);
          await fbUpdate(u, { displayName: name });
          await sendEmailVerification(u);
          return;
        }
        const accounts = read<Record<string, { name: string; pass: string }>>("shai.accounts", {});
        const key = email.toLowerCase();
        if (accounts[key]) throw new Error("An account with this email already exists");
        write("shai.accounts", { ...accounts, [key]: { name, pass: await hash(password) } });
        signIn(demoUser(name, key));
      },
      async google() {
        if (DEMO) throw new Error("Google sign-in needs Firebase keys. See README.");
        await signInWithPopup(fbAuth(), new GoogleAuthProvider());
      },
      async sendCode(number) {
        if (!/^\+\d{7,15}$/.test(number)) throw new Error("Include the country code, like +263771234567");
        if (DEMO) {
          phone.current = { number, code: String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, "0") };
          return phone.current.code!; // shown on screen: demo mode sends no SMS
        }
        phone.current.recaptcha ??= new RecaptchaVerifier(fbAuth(), "recaptcha", { size: "invisible" });
        phone.current.result = await signInWithPhoneNumber(fbAuth(), number, phone.current.recaptcha);
        return null;
      },
      async confirmCode(code) {
        if (!DEMO) { if (!phone.current.result) throw new Error("Request a code first"); return void (await phone.current.result.confirm(code)); }
        if (!phone.current.code || code !== phone.current.code) throw new Error("That code doesn't match");
        signIn(demoUser(phone.current.number!, phone.current.number!));
      },
      async reset(email) {
        if (DEMO) throw new Error("Demo mode sends no email. Add Firebase keys to enable password reset.");
        await sendPasswordResetEmail(fbAuth(), email);
      },
      async addPasskey() {
        const t = await token();
        const optionsJSON = await api("/api/passkeys/register/options", {}, t);
        await api("/api/passkeys/register/verify", await startRegistration({ optionsJSON }), t);
      },
      async passkeyLogin() {
        const optionsJSON = await api("/api/passkeys/login/options", {});
        const res = await api("/api/passkeys/login/verify", await startAuthentication({ optionsJSON }));
        if (res.customToken) return void (await signInWithCustomToken(fbAuth(), res.customToken));
        passkeyToken.current = res.demoToken;
        write("shai.passkeyToken", res.demoToken);
        const s = res.session;
        setUser({ uid: s.uid, name: s.name, email: s.email ?? "passkey@demo.home", role: s.role, verified: true });
        write("shai.user", { uid: s.uid, name: s.name, email: s.email ?? "passkey@demo.home", role: s.role, verified: true });
      },
      async updateProfile(name, file) {
        if (file && (!file.type.startsWith("image/") || file.size > 2_000_000)) throw new Error("Choose an image under 2 MB");
        if (DEMO) {
          const photo = file ? await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(file); }) : user?.photo;
          return signIn({ ...user!, name, photo });
        }
        const u = fbAuth().currentUser!;
        let photoURL = u.photoURL;
        if (file) {
          const r = ref(fbStorage(), `avatars/${u.uid}`);
          await uploadBytes(r, file);
          photoURL = await getDownloadURL(r);
        }
        await fbUpdate(u, { displayName: name, photoURL });
        setUser((p) => p && { ...p, name, photo: photoURL ?? undefined });
      },
      setDemoRole(role) { if (DEMO && user) { passkeyToken.current = null; write("shai.passkeyToken", null); signIn({ ...user, role }); } },
      async logout() { if (!DEMO) await signOut(fbAuth()); signIn(null); },
    };
  }, [user, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
