import { TabBar } from "@/components/TabBar";
import { EndedNotice } from "@/components/roleplay/EndedNotice";
import { Toaster } from "@/components/ui/Toast";
import { LiveUpdates } from "@/components/push/LiveUpdates";
import { requireProfile } from "@/lib/auth";
import { fetchNeedsMeCount } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/server";

export default async function TabsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Signed in and onboarded, or redirected to /login or /onboarding.
  await requireProfile();
  // The badge still works if this fails: the tab bar refetches it on the phone.
  const yourTurnCount = await fetchNeedsMeCount(await createClient()).catch(() => 0);

  return (
    <>
      <main className="flex flex-1 flex-col pb-tab-bar">{children}</main>
      <TabBar initialYourTurnCount={yourTurnCount} />
      <EndedNotice />
      <LiveUpdates />
      <Toaster />
    </>
  );
}
