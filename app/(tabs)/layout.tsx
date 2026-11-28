import { TabBar } from "@/components/TabBar";

export default function TabsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <main className="flex flex-1 flex-col pb-tab-bar">{children}</main>
      {/* Badge count is wired up with the roleplay feature. */}
      <TabBar yourTurnCount={0} />
    </>
  );
}
