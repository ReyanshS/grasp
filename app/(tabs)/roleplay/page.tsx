import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { LargeTitle } from "@/components/LargeTitle";
import { TopBar } from "@/components/TopBar";
import { InboxScreen } from "@/components/roleplay/InboxScreen";

export const metadata: Metadata = { title: "Roleplay · Grasp" };

/** Roleplay inbox: Your turn / Waiting / Finished, kept live with Realtime. */
export default function RoleplayPage() {
  return (
    <>
      <TopBar title="Roleplay" titleOnScroll />
      {/* Same place as Home's streak pill: in the title row, at the 16px gutter. */}
      <LargeTitle
        trailing={
          <Link
            href="/roleplay/new"
            aria-label="Start a roleplay"
            className="flex size-touch-min shrink-0 items-center justify-center self-center rounded-full bg-surface-strong text-ink active:opacity-70"
          >
            <Plus aria-hidden size={24} strokeWidth={1.75} />
          </Link>
        }
      >
        Roleplay
      </LargeTitle>
      <InboxScreen />
    </>
  );
}
