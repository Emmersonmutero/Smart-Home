import "@fontsource-variable/manrope";
import "@fontsource-variable/sora";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "SmartHome Pro",
  description: "Monitor and control your lights, locks, cameras, climate and energy, and browse sample smart home devices.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  appleWebApp: { capable: true, title: "SmartHome Pro", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1020" };

// Applies the saved theme before first paint to avoid a flash.
const theme = `try{if(localStorage.getItem("shai.theme")!=="light")document.documentElement.classList.add("dark")}catch(e){document.documentElement.classList.add("dark")}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
