"use client";

import Link from "next/link";
import { useState } from "react";
import { LogOut, Settings, ShieldCheck, UserPen } from "lucide-react";
import { logOut } from "@/lib/actions/auth";
import { BottomSheet } from "@/components/ui/BottomSheet";

// Focus ring drawn inside the row so the sheet's scroll area can't clip it.
const ROW =
  "flex min-h-touch-min w-full items-center gap-md rounded-sm py-md text-left text-title-sm text-ink active:opacity-70 focus-visible:-outline-offset-2";

/** Top-bar settings button and its sheet. */
export function ProfileSettings() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Settings"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex size-touch-min items-center justify-center rounded-full text-ink active:bg-surface-soft"
      >
        <Settings aria-hidden size={24} strokeWidth={1.75} />
      </button>

      <BottomSheet open={open} onClose={() => setOpen(false)} title="Settings">
        <ul className="divide-y divide-hairline-soft">
          <li>
            <Link href="/profile/edit" className={ROW} onClick={() => setOpen(false)}>
              <UserPen aria-hidden size={22} strokeWidth={1.75} />
              Edit profile
            </Link>
          </li>
          <li>
            <Link href="/profile/blocked" className={ROW} onClick={() => setOpen(false)}>
              <ShieldCheck aria-hidden size={22} strokeWidth={1.75} />
              Blocked people
            </Link>
          </li>
          <li>
            <form action={logOut}>
              <button type="submit" className={ROW}>
                <LogOut aria-hidden size={22} strokeWidth={1.75} />
                Log out
              </button>
            </form>
          </li>
        </ul>
      </BottomSheet>
    </>
  );
}
