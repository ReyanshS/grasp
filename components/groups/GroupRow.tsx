"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Languages } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { joinGroup, memberLabel, type Group } from "@/lib/groups";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";
import { LIST_ROW } from "@/components/friends/listRow";

/** A group in the list: opens the group; Join right here if not a member. */
export function GroupRow({ group, onJoined }: { group: Group; onJoined: () => void }) {
  const [busy, setBusy] = useState(false);

  async function join() {
    setBusy(true);
    try {
      await joinGroup(createClient(), group.slug);
      onJoined();
    } catch {
      showToast("Couldn't join. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={LIST_ROW}>
      <Link href={`/groups/${group.slug}`} className="flex min-w-0 flex-1 items-center gap-md">
        <span className="flex size-avatar-md shrink-0 items-center justify-center rounded-full bg-surface-soft text-ink">
          <Languages aria-hidden size={22} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-title-md text-ink">{group.name}</span>
          <span className="block truncate text-caption-sm text-muted">{memberLabel(group.memberCount)}</span>
        </span>
      </Link>
      {group.isMember ? (
        <span className="flex min-h-touch-min shrink-0 items-center gap-xs px-sm text-caption-sm text-muted">
          <Check aria-hidden size={22} strokeWidth={1.75} />
          Joined
        </span>
      ) : (
        <Button
          variant="secondary"
          className="relative h-[36px]! w-auto! shrink-0 px-md! before:absolute before:inset-x-0 before:-inset-y-xs"
          pending={busy}
          onClick={() => void join()}
          aria-label={`Join ${group.name}`}
        >
          Join
        </Button>
      )}
    </li>
  );
}
