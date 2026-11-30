// Server only: the VAPID private key must never reach a browser bundle.
import "server-only";
import { WebPushError, sendNotification, setVapidDetails } from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type Admin = SupabaseClient<Database>;

/** What the service worker (public/sw.js) shows. Keep it short: it can appear on a lock screen. */
export type PushPayload = {
  title: string;
  body: string;
  /** Opened when the notification is tapped. Always a path inside Grasp. */
  url: string;
  /** Same tag = the new notification replaces the old one (one per roleplay or group). */
  tag: string;
};

let configured: boolean | null = null;

/** Push is optional: without keys the app works, it just doesn't send notifications. */
function configure(): boolean {
  if (configured !== null) return configured;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    console.warn("Push notifications are off: set NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT.");
    configured = false;
    return false;
  }
  setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return true;
}

/**
 * Claims each key in push_sent. Returns only the keys that were new: anything already sent
 * (a retry, a repeated call) is skipped, so nobody is notified twice for the same thing.
 */
export async function claimOnce(admin: Admin, keys: string[]): Promise<Set<string>> {
  if (keys.length === 0) return new Set();
  const { data, error } = await admin
    .from("push_sent")
    .upsert(
      keys.map((key) => ({ key })),
      { onConflict: "key", ignoreDuplicates: true },
    )
    .select("key");
  if (error) throw new Error(`push_sent: ${error.message}`);
  return new Set(data.map((row) => row.key));
}

/** Sends to every device of these students. Expired devices are removed. Never throws. */
export async function sendPush(admin: Admin, userIds: string[], payload: PushPayload): Promise<number> {
  if (userIds.length === 0 || !configure()) return 0;

  const { data: subs, error } = await admin
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .in("user_id", userIds);
  if (error) {
    console.error("Push: could not load devices:", error.message);
    return 0;
  }

  const body = JSON.stringify(payload);
  const results = await Promise.all(
    subs.map(async (sub) => {
      try {
        await sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, body, {
          TTL: 60 * 60 * 24,
          urgency: "high",
          timeout: 10_000,
        });
        return true;
      } catch (err) {
        // 404 / 410: the device unsubscribed or the browser was reset. Forget it.
        if (err instanceof WebPushError && (err.statusCode === 404 || err.statusCode === 410)) {
          await admin.from("push_subscriptions").delete().eq("id", sub.id);
        } else {
          console.error("Push: send failed:", err instanceof WebPushError ? err.statusCode : err);
        }
        return false;
      }
    }),
  );
  return results.filter(Boolean).length;
}
