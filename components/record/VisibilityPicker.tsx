"use client";

import { useState } from "react";
import { Languages, Lock, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { isPrivate, PRIVATE, type Visibility } from "@/lib/feed";
import type { Group } from "@/lib/groups";
import { readShareNoteSeen, rememberShareNoteSeen } from "@/lib/share-note";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

type VisibilityPickerProps = {
  value: Visibility;
  onChange: (value: Visibility) => void;
  /** Groups I've joined (only these can be picked). null while they load: chips show as placeholders. */
  groups: readonly Pick<Group, "id" | "name">[] | null;
  idBase: string;
};

/**
 * "Who can hear this": multi-select chips. Only me clears the others; picking another clears Only me.
 * The first time a student shares, a one-time safety note explains what sharing means.
 */
export function VisibilityPicker({ value, onChange, groups, idBase }: VisibilityPickerProps) {
  const [noteOpen, setNoteOpen] = useState(false);
  const labelId = `${idBase}-label`;

  function share(next: Visibility) {
    if (!isPrivate(next) && !readShareNoteSeen()) setNoteOpen(true);
    onChange(next);
  }

  return (
    <div>
      <p id={labelId} className="text-micro-label uppercase text-muted">
        Who can hear this
      </p>
      {groups === null ? (
        <div aria-busy="true" aria-label="Loading sharing options" className="mt-xs flex flex-wrap gap-x-sm">
          {[96, 112, 104].map((width) => (
            <span key={width} className="flex h-touch-min items-center">
              <Skeleton className="h-[40px] rounded-full" style={{ width }} />
            </span>
          ))}
        </div>
      ) : (
      <div role="group" aria-labelledby={labelId} className="mt-xs flex flex-wrap gap-x-sm">
        <Chip icon={Lock} label="Only me" pressed={isPrivate(value)} onPress={() => onChange(PRIVATE)} />
        <Chip
          icon={Users}
          label="Friends"
          pressed={value.isPublic}
          onPress={() => share({ ...value, isPublic: !value.isPublic })}
        />
        {groups.map((group) => {
          const pressed = value.groupIds.includes(group.id);
          return (
            <Chip
              key={group.id}
              icon={Languages}
              label={group.name}
              pressed={pressed}
              onPress={() =>
                share({
                  ...value,
                  groupIds: pressed ? value.groupIds.filter((id) => id !== group.id) : [...value.groupIds, group.id],
                })
              }
            />
          );
        })}
      </div>
      )}

      <BottomSheet open={noteOpen} onClose={() => setNoteOpen(false)} title="Before you share">
        <div className="flex gap-md rounded-md bg-surface-soft p-base text-body-sm text-ink">
          <ShieldCheck aria-hidden size={24} strokeWidth={1.75} className="shrink-0" />
          <p>
            Your friends can hear posts you share with Friends, and members can hear posts you share with a group.
            Don&apos;t say your full name, school, address or phone number.
            You can change who hears it later, and anyone can report a post.
          </p>
        </div>
        <div className="mt-lg">
          <Button
            onClick={() => {
              rememberShareNoteSeen();
              setNoteOpen(false);
            }}
          >
            Got it
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

type ChipProps = { icon: LucideIcon; label: string; pressed: boolean; onPress: () => void };

/** 40px pill with a 44px hit area. Selected = ink fill (never Ember). */
function Chip({ icon: Icon, label, pressed, onPress }: ChipProps) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onPress} className="flex h-touch-min items-center">
      <span
        className={`flex h-[40px] items-center gap-sm rounded-full border px-base text-button-sm ${
          pressed ? "border-ink bg-ink text-on-ink" : "border-hairline bg-surface-soft text-ink active:bg-surface-strong"
        }`}
      >
        <Icon aria-hidden size={22} strokeWidth={1.75} />
        {label}
      </span>
    </button>
  );
}
