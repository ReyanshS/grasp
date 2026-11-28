import { TabBar } from "@/components/TabBar";
import { Toaster } from "@/components/ui/Toast";
import { requireProfile } from "@/lib/auth";

export default async function TabsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Signed in and onboarded, or redirected to /login or /onboarding.
  await requireProfile();

  return (
    <>
      <main className="flex flex-1 flex-col pb-tab-bar">{children}</main>
      {/* Badge count is wired up with the roleplay feature. */}
      <TabBar yourTurnCount={0} />
      <Toaster />
    </>
  );
}
