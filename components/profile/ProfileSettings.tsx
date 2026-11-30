"use client";

import Link from "next/link";
import { useState } from "react";
import { LogOut, Settings, ShieldCheck, Trash2, UserPen } from "lucide-react";
import { logOut } from "@/lib/actions/auth";
import { forgetThisDevice } from "@/lib/push/client";
import { createClient } from "@/lib/supabase/client";
import { NotificationsSetting } from "@/components/push/Notifications";
import { DeleteAccountSheet } from "@/components/profile/DeleteAccountSheet";
import { BottomSheet } from "@/components/ui/BottomSheet";

// Focus ring drawn inside the row so the sheet's scroll area can't clip it.
const ROW_BASE =
  "flex min-h-touch-min w-full items-center gap-md rounded-sm py-md text-left text-title-sm active:opacity-70 focus-visible:-outline-offset-2";
const ROW = `${ROW_BASE} text-ink`;
// Destructive (error color), like the other destructive text actions.
const DANGER_ROW = `${ROW_BASE} text-error`;

/** Top-bar settings button and its sheet. */
export function ProfileSettings() {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
            <NotificationsSetting rowClassName={ROW} />
          </li>
          <li>
            <form
              action={async () => {
                // Stop this device getting the student's notifications before the session ends.
                await forgetThisDevice(createClient());
                await logOut();
              }}
            >
              <button type="submit" className={ROW}>
                <LogOut aria-hidden size={22} strokeWidth={1.75} />
                Log out
              </button>
            </form>
          </li>
          <li>
            <button
              type="button"
              className={DANGER_ROW}
              aria-haspopup="dialog"
              onClick={() => {
                setOpen(false);
                setDeleting(true);
              }}
            >
              <Trash2 aria-hidden size={22} strokeWidth={1.75} />
              Delete account
            </button>
          </li>
        </ul>
      </BottomSheet>

      <DeleteAccountSheet open={deleting} onClose={() => setDeleting(false)} />
    </>
  );
}
