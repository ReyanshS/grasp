import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { TopBar } from "@/components/TopBar";
import { BlockedList } from "@/components/people/BlockedList";

export const metadata: Metadata = { title: "Blocked people · Grasp" };

/** Pushed screen from Profile settings. */
export default async function BlockedPage() {
  await requireProfile();
  return (
    <>
      <TopBar
        title="Blocked people"
        left={
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
          >
            <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
          </Link>
        }
      />
      <BlockedList />
    </>
  );
}
