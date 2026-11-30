import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// Browser side of push notifications. The service worker is public/sw.js; sending is server-side
// (app/api/notify/...). Everything here is opt-in and safe to call when push isn't available.

type Client = SupabaseClient<Database>;

/** Read literally so Next.js inlines it. Public by design (it's the VAPID *public* key). */
const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

// ---------- asking the server to notify the partner / group (best effort) ----------

function ping(path: string) {
  // keepalive: still sent if the student leaves the screen right after.
  void fetch(path, { method: "POST", keepalive: true }).catch(() => undefined);
}

/** After sending an invite, accepting one, or sending a turn. The server decides who (if anyone). */
export function notifyRoleplay(roleplayId: string) {
  ping(`/api/notify/roleplay/${roleplayId}`);
}

/** After a recording is shared with one or more groups. */
export function notifyRecording(recordingId: string) {
  ping(`/api/notify/recording/${recordingId}`);
}

// ---------- this device's notification setting ----------

export type PushStatus =
  /** Still checking. */
  | "loading"
  /** The server has no push keys. */
  | "not-configured"
  /** iPhone/iPad in Safari: notifications only work once Grasp is on the Home Screen. */
  | "needs-install"
  /** This browser can't do push at all. */
  | "unsupported"
  /** The student blocked notifications in the browser settings. */
  | "denied"
  | "off"
  | "on";

function isIOS(): boolean {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac with a touch screen.
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function isStandalone(): boolean {
  const legacy = (navigator as Navigator & { standalone?: boolean }).standalone;
  return window.matchMedia("(display-mode: standalone)").matches || legacy === true;
}

function supported(): boolean {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export function registerServiceWorker(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await registerServiceWorker();
  return registration.pushManager.getSubscription();
}

/**
 * "on" only when this device has a subscription AND the server has it for the signed-in student.
 * A device another student turned on (shared phone) shows "off" until this student turns it on.
 */
export async function getPushStatus(supabase: Client): Promise<PushStatus> {
  if (!PUBLIC_KEY) return "not-configured";
  if (!supported()) return isIOS() && !isStandalone() ? "needs-install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  const sub = await currentSubscription();
  if (!sub || Notification.permission !== "granted") return "off";
  const { data, error } = await supabase.from("push_subscriptions").select("id").eq("endpoint", sub.endpoint).maybeSingle();
  if (error) throw new Error("Could not check notifications.");
  return data ? "on" : "off";
}

/** Must be called straight from a tap: iPhones only show the permission prompt for a user gesture. */
export async function turnOnPush(supabase: Client): Promise<PushStatus> {
  if (!PUBLIC_KEY) return "not-configured";
  if (!supported()) return isIOS() && !isStandalone() ? "needs-install" : "unsupported";

  const permission = await Notification.requestPermission();
  if (permission === "denied") return "denied";
  if (permission !== "granted") return "off";

  const registration = await registerServiceWorker();
  await navigator.serviceWorker.ready;
  const sub =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY),
    }));

  const json = sub.toJSON();
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!json.endpoint || !p256dh || !auth) throw new Error("This browser returned an incomplete subscription.");
  const { error } = await supabase.rpc("save_push_subscription", { p_endpoint: json.endpoint, p_p256dh: p256dh, p_auth: auth });
  if (error) throw new Error("Could not save the notification setting.");
  return "on";
}

/** Stops notifications on this device (server row first, while still signed in). */
export async function turnOffPush(supabase: Client): Promise<void> {
  if (!supported()) return;
  const sub = await currentSubscription();
  if (!sub) return;
  await supabase.rpc("delete_push_subscription", { p_endpoint: sub.endpoint });
  await sub.unsubscribe();
}

/** On log out: this device must stop getting the student's notifications. Never throws. */
export async function forgetThisDevice(supabase: Client): Promise<void> {
  try {
    await turnOffPush(supabase);
  } catch {
    // Logging out must never fail because of notifications.
  }
}
