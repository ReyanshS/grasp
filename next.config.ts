import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/**
 * This laptop's own LAN addresses (e.g. 192.168.0.82), so a phone on the same Wi-Fi can load
 * the dev server's scripts. Next.js blocks other origins in development by default; without this
 * the page renders on the phone but nothing interactive works. Only affects `next dev`.
 */
function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flatMap((ifaces) => ifaces ?? [])
    .filter((iface) => iface.family === "IPv4" && !iface.internal)
    .map((iface) => iface.address);
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: lanAddresses(),
  // The push service worker must never be served stale, or fixes to it would take days to arrive.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
