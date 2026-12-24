"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, motionOK } from "@/components/gsap";

/** Page transition: runs on every route change. */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => { if (motionOK()) gsap.from(ref.current, { opacity: 0, y: 10, duration: 0.4, ease: "power2.out", clearProps: "all" }); }, { scope: ref });
  return <div ref={ref}>{children}</div>;
}
