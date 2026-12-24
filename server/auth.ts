import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Role } from "../lib/core/types";
import { config } from "./config";
import { adminAuth, db } from "./firebase";

export interface Session { uid: string; name: string; email?: string; role: Role; expiresAt?: number }
export class AuthError extends Error {}

const ROLES: Role[] = ["owner", "family", "guest"];
const secret = randomBytes(32);
const sign = (v: string) => createHmac("sha256", secret).update(v).digest("base64url");

/** Signed short-lived session issued after a passkey check in demo mode. */
export function demoPasskeyToken(s: Session): string {
  const body = Buffer.from(JSON.stringify({ ...s, expiresAt: Date.now() + 12 * 3600_000 })).toString("base64url");
  return `pk.${body}.${sign(body)}`;
}

export async function authenticate(token: unknown): Promise<Session> {
  if (typeof token !== "string" || !token) throw new AuthError("Sign in required");
  if (config.demo) {
    const [kind, body, mac] = token.split(".");
    if (kind === "pk" && body && mac) {
      const want = Buffer.from(sign(body));
      if (want.length === mac.length && timingSafeEqual(want, Buffer.from(mac))) return JSON.parse(Buffer.from(body, "base64url").toString());
      throw new AuthError("Session expired");
    }
    const [prefix, role, name] = token.split(":");
    if (prefix !== "demo" || !ROLES.includes(role as Role)) throw new AuthError("Invalid demo session");
    const who = decodeURIComponent(name || "Demo user").slice(0, 40);
    return { uid: `demo-${who}`, name: who, role: role as Role };
  }
  const t = await adminAuth!.verifyIdToken(token, true).catch(() => { throw new AuthError("Session expired"); });
  const ref = db!.collection("users").doc(t.uid);
  let user = (await ref.get()).data();
  const email = t.email?.toLowerCase();
  if ((!user || user.homeId !== config.homeId) && email && t.email_verified) {
    // First visit: claim the owner seat or an invitation, only for a verified address.
    const invite = (await db!.collection("invites").doc(`${config.homeId}_${email}`).get()).data();
    const role: Role | undefined = email === config.ownerEmail ? "owner" : invite?.role;
    if (role) {
      user = { homeId: config.homeId, role, email, name: t.name ?? email, expiresAt: invite?.expiresAt ?? null };
      await ref.set(user, { merge: true });
    }
  }
  if (!user || user.homeId !== config.homeId || !ROLES.includes(user.role)) throw new AuthError(t.email && !t.email_verified ? "Verify your email, then sign in again" : "You haven't been invited to this home");
  if (user.expiresAt && user.expiresAt < Date.now()) throw new AuthError("Your access has expired");
  return { uid: t.uid, name: user.name || t.name || email || "Member", email, role: user.role, expiresAt: user.expiresAt ?? undefined };
}

export interface Member { id: string; email: string; name?: string; role: Role; expiresAt?: number | null }
const demoMembers = new Map<string, Member>();

export async function listMembers(): Promise<Member[]> {
  if (!db) return [...demoMembers.values()];
  const [users, invites] = await Promise.all(["users", "invites"].map((c) => db!.collection(c).where("homeId", "==", config.homeId).get()));
  const byEmail = new Map<string, Member>();
  for (const d of [...invites!.docs, ...users!.docs]) {
    const m = d.data();
    if (m.email) byEmail.set(m.email, { id: m.email, email: m.email, name: m.name, role: m.role, expiresAt: m.expiresAt });
  }
  return [...byEmail.values()];
}

export async function inviteMember(input: { email?: unknown; role?: unknown; days?: unknown }): Promise<Member> {
  const email = String(input.email ?? "").trim().toLowerCase();
  const role = input.role as Role;
  if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) throw new Error("Enter a valid email");
  if (role !== "family" && role !== "guest") throw new Error("Role must be family or guest");
  if (email === config.ownerEmail) throw new Error("That is the owner's address");
  const days = Math.min(30, Math.max(1, Number(input.days) || 2));
  const member: Member = { id: email, email, role, expiresAt: role === "guest" ? Date.now() + days * 86_400_000 : null };
  if (!db) demoMembers.set(email, member);
  else {
    await db.collection("invites").doc(`${config.homeId}_${email}`).set({ ...member, homeId: config.homeId });
    const existing = await db.collection("users").where("email", "==", email).get();
    for (const d of existing.docs) if (d.data().homeId === config.homeId) await d.ref.update({ role, expiresAt: member.expiresAt });
  }
  return member;
}

export async function removeMember(email: string): Promise<void> {
  email = email.toLowerCase();
  if (email === config.ownerEmail) throw new Error("The owner can't be removed");
  if (!db) return void demoMembers.delete(email);
  await db.collection("invites").doc(`${config.homeId}_${email.replaceAll("/", "")}`).delete();
  const users = await db.collection("users").where("email", "==", email).get();
  for (const d of users.docs) if (d.data().homeId === config.homeId) await d.ref.delete();
}
