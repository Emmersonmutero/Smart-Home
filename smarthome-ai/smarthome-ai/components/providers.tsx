"use client";
import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import "./install";
import { AuthProvider } from "@/lib/client/auth";
import { HomeProvider } from "@/lib/client/home";
import { Toasts } from "./shell";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Offline support is only registered in production so it never caches dev builds.
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider><HomeProvider>{children}<Toasts /></HomeProvider></AuthProvider>
    </MotionConfig>
  );
}
