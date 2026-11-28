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
};

export default nextConfig;
