import type { NextConfig } from "next";

const config: NextConfig = {
  // NEXT_OUTPUT=export produces a static site in out/ for Firebase Hosting.
  output: process.env.NEXT_OUTPUT === "export" ? "export" : undefined,
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
};

export default config;
