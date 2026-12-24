import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import { authenticate, AuthError, demoPasskeyToken, type Session } from "./auth";
import { config } from "./config";
import { adminAuth, db } from "./firebase";

interface Credential { id: string; publicKey: string; counter: number; session: Session }
const FILE = ".data/passkeys.json";
const challenges = new Map<string, { expires: number; uid?: string }>();

const readFile = (): Record<string, Credential> => { try { return JSON.parse(readFileSync(FILE, "utf8")); } catch { return {}; } };
async function get(id: string): Promise<Credential | undefined> {
  if (db) return (await db.collection("passkeys").doc(id).get()).data() as Credential | undefined;
  return readFile()[id];
}
async function put(c: Credential): Promise<void> {
  if (db) return void (await db.collection("passkeys").doc(c.id).set(JSON.parse(JSON.stringify(c))));
  mkdirSync(".data", { recursive: true });
  writeFileSync(FILE, JSON.stringify({ ...readFile(), [c.id]: c }));
}
function remember(challenge: string, uid?: string) {
  for (const [k, v] of challenges) if (v.expires < Date.now()) challenges.delete(k);
  if (challenges.size > 500) throw new Error("Too many sign-in attempts. Try again shortly.");
  challenges.set(challenge, { expires: Date.now() + 120_000, uid });
}
function take(uid?: string) {
  return (challenge: string) => {
    const c = challenges.get(challenge);
    challenges.delete(challenge);
    return !!c && c.expires > Date.now() && c.uid === uid;
  };
}

export async function registerOptions(token: string) {
  const s = await authenticate(token);
  const options = await generateRegistrationOptions({
    rpName: "SmartHome Pro", rpID: config.rpId, userName: s.email ?? s.name, userID: new TextEncoder().encode(s.uid),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  remember(options.challenge, s.uid);
  return options;
}
export async function registerVerify(token: string, response: any) {
  const s = await authenticate(token);
  const r = await verifyRegistrationResponse({ response, expectedChallenge: take(s.uid), expectedOrigin: config.origins, expectedRPID: config.rpId, requireUserVerification: true });
  if (!r.verified) throw new AuthError("Passkey could not be verified");
  const c = r.registrationInfo.credential;
  await put({ id: c.id, publicKey: Buffer.from(c.publicKey).toString("base64url"), counter: c.counter, session: s });
  return { ok: true };
}
export async function loginOptions() {
  const options = await generateAuthenticationOptions({ rpID: config.rpId, userVerification: "required" });
  remember(options.challenge);
  return options;
}
export async function loginVerify(response: any) {
  const stored = await get(String(response?.id ?? "").replaceAll("/", ""));
  if (!stored) throw new AuthError("Unknown passkey. Sign in another way and add it again.");
  const r = await verifyAuthenticationResponse({
    response, expectedChallenge: take(), expectedOrigin: config.origins, expectedRPID: config.rpId, requireUserVerification: true,
    credential: { id: stored.id, publicKey: new Uint8Array(Buffer.from(stored.publicKey, "base64url")), counter: stored.counter },
  });
  if (!r.verified) throw new AuthError("Passkey could not be verified");
  await put({ ...stored, counter: r.authenticationInfo.newCounter });
  if (config.demo) return { demoToken: demoPasskeyToken(stored.session), session: stored.session };
  // Membership is re-checked on every connection, so a removed user gains nothing here.
  return { customToken: await adminAuth!.createCustomToken(stored.session.uid) };
}
