import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Skip Next internals (static files, images, dev HMR), icons, the manifest and the service
    // worker (a login redirect on sw.js would break push notifications).
    "/((?!_next/|favicon.ico|icon|apple-icon|pwa-icon|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
