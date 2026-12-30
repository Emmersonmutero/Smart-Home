"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { applyReport, execute, meter, runClock, sampleSolarWatts, visibleState, type Result } from "../core/engine";
import { seedState } from "../core/seed";
import type { Command, HomeState, Role } from "../core/types";
import { useAuth } from "./auth";
import { GATEWAY_URL } from "./env";

export type Link = "connecting" | "live" | "offline" | "local";
export interface Toast { id: number; text: string; level: "info" | "error" | "critical" }
interface Home {
  state: HomeState | null; role: Role; link: Link; error: string; toasts: Toast[];
  send: (cmd: Command) => Promise<boolean>;
  toast: (text: string, level?: Toast["level"]) => void;
}
const Ctx = createContext<Home | null>(null);
export const useHome = () => useContext(Ctx)!;

// Commands that are dangerous to replay late are never queued while offline.
const unsafeToQueue = (c: Command) => c.type === "alarm.set" || c.type === "emergency.set" || c.type === "scene.run" || (c.type === "device.set" && "locked" in c.patch);
const load = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export function HomeProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth();
  const local = !GATEWAY_URL;
  const [state, setState] = useState<HomeState | null>(null);
  const [role, setRole] = useState<Role>("guest");
  const [link, setLink] = useState<Link>(local ? "local" : "connecting");
  const [error, setError] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const stateRef = useRef<HomeState | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const pending = useRef(new Map<string, (ok: boolean, error?: string) => void>());
  const queue = useRef<{ cmd: Command; at: number }[]>([]);
  const owner = useRef("");
  const seen = useRef<Set<string> | null>(null);

  const toast = useCallback((text: string, level: Toast["level"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, level }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  const receive = useCallback((next: HomeState) => {
    // Surface new critical alerts as an in-app toast and, if allowed, a system notification.
    for (const n of next.notifications.filter((n) => seen.current && !seen.current.has(n.id) && n.level === "critical")) {
      toast(`${n.title}: ${n.body}`, "critical");
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden)
        navigator.serviceWorker?.ready.then((r) => r.showNotification(n.title, { body: n.body, tag: n.id })).catch(() => {});
    }
    seen.current = new Set(next.notifications.map((n) => n.id));
    stateRef.current = next;
    setState(next);
  }, [toast]);

  // ---- In-browser simulation (no gateway configured) ----
  const full = useRef<HomeState | null>(null);
  const settle = useCallback((r: Result) => {
    let next = r.state;
    const writes = [...r.writes];
    for (let i = 0; i < writes.length && i < 200; i++) {
      const out = applyReport(next, writes[i]!.id, writes[i]!.patch);
      next = out.state; writes.push(...out.writes);
    }
    full.current = next;
    save("shai.home", next);
    receive(visibleState(next, user?.role ?? "guest"));
  }, [receive, user?.role]);

  useEffect(() => {
    if (!user || !local) return;
    full.current ??= load<HomeState>("shai.home") ?? seedState();
    setRole(user.role);
    settle({ state: full.current, writes: [] });
    let minute = new Date().toTimeString().slice(0, 5);
    const t = setInterval(() => {
      const now = new Date();
      const m = now.toTimeString().slice(0, 5);
      const r = m === minute ? { state: full.current!, writes: [] } : runClock(full.current!, now);
      minute = m;
      settle({ state: meter(r.state, 10, now, r.state.home?.sample === false ? 0 : sampleSolarWatts(now)), writes: r.writes });
    }, 10_000);
    return () => clearInterval(t);
  }, [user, local, settle]);

  // ---- Gateway connection ----
  useEffect(() => {
    if (!user || local) return;
    if (owner.current !== `${user.uid}.${user.role}`) queue.current = [];
    owner.current = `${user.uid}.${user.role}`;
    const cacheKey = `shai.cache.${user.uid}.${user.role}`;
    // Never show one account's data to the next.
    stateRef.current = null; seen.current = null; setState(null);
    const cached = load<{ state: HomeState; role: Role }>(cacheKey);
    if (cached) { setRole(cached.role); receive(cached.state); }
    let closed = false, retry = 0;
    let timer: ReturnType<typeof setTimeout>;
    const connect = () => {
      const ws = new WebSocket(`${GATEWAY_URL.replace(/^http/, "ws")}/ws`);
      socket.current = ws;
      ws.onopen = async () => ws.send(JSON.stringify({ type: "auth", token: await token() }));
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === "ack") {
          if (msg.reqId) pending.current.get(msg.reqId)?.(msg.ok, msg.error);
          else if (!msg.ok) setError(msg.error);
          return;
        }
        if (msg.type !== "state") return;
        retry = 0; setLink("live"); setError(""); setRole(msg.role); receive(msg.state);
        save(cacheKey, { state: msg.state, role: msg.role });
        for (const q of queue.current.splice(0)) if (Date.now() - q.at < 300_000) void token().then((t) => ws.send(JSON.stringify({ type: "command", command: q.cmd, token: t })));
      };
      ws.onclose = (e) => {
        if (closed) return;
        setLink("offline");
        for (const done of pending.current.values()) done(false, "Connection lost");
        if (e.code === 4001) {
          // Access was refused: drop cached home data.
          localStorage.removeItem(cacheKey);
          stateRef.current = null; setState(null);
          setError(e.reason || "Access refused");
        }
        timer = setTimeout(connect, Math.min(15_000, 1000 * 2 ** retry++));
      };
    };
    connect();
    return () => { closed = true; clearTimeout(timer); socket.current?.close(); };
  }, [user, local, token, receive]);

  const send = useCallback(async (cmd: Command) => {
    if (!user) return false;
    if (local) {
      const r = execute(full.current!, cmd, { name: user.name, role: user.role });
      if (r.error) { toast(r.error, "error"); return false; }
      settle(r);
      return true;
    }
    const ws = socket.current;
    if (ws?.readyState !== WebSocket.OPEN) {
      if (unsafeToQueue(cmd)) { toast("You're offline. Locks, alarm and scenes need a live connection.", "error"); return false; }
      queue.current.push({ cmd, at: Date.now() });
      toast("You're offline. This will be sent when you reconnect.");
      return false;
    }
    const reqId = Math.random().toString(36).slice(2);
    return new Promise<boolean>((resolve) => {
      const done = (ok: boolean, err?: string) => {
        clearTimeout(timeout); pending.current.delete(reqId);
        if (!ok) toast(err ?? "Command failed", "error");
        resolve(ok);
      };
      const timeout = setTimeout(() => done(false, "The gateway didn't respond"), 8000);
      pending.current.set(reqId, done);
      void token().then((t) => ws.send(JSON.stringify({ type: "command", reqId, command: cmd, token: t })));
    });
  }, [user, local, settle, toast, token]);

  return <Ctx.Provider value={{ state, role, link, error, toasts, send, toast }}>{children}</Ctx.Provider>;
}
