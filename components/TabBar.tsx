"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUser, House, Theater, Users, type LucideIcon } from "lucide-react";
import { useNeedsMeCount } from "@/hooks/useRoleplay";

type Tab = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const TABS: readonly Tab[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/roleplay", label: "Roleplay", icon: Theater },
  { href: "/groups", label: "Groups", icon: Users },
  { href: "/profile", label: "Profile", icon: CircleUser },
];

function isActive(pathname: string, href: string): boolean {
  // Friends and people's profiles are pushed from Home.
  if (href === "/") return pathname === "/" || pathname === "/friends" || pathname.startsWith("/u/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

type TabBarProps = {
  /** Roleplays waiting on the student (their turn, or an invite to answer), from the server. The badge hides at 0. */
  initialYourTurnCount: number;
};

export function TabBar({ initialYourTurnCount }: TabBarProps) {
  const pathname = usePathname();
  // Live: updates when a friend sends a turn or an invite, without a reload.
  const yourTurnCount = useNeedsMeCount(initialYourTurnCount);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-app border-t border-hairline bg-canvas pb-safe"
    >
      <ul className="flex h-tab-bar">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          const showBadge = href === "/roleplay" && yourTurnCount > 0;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={showBadge ? `${label}, ${yourTurnCount} waiting for you` : undefined}
                className={`flex h-full flex-col items-center justify-center gap-xxs text-tab-label ${
                  active ? "text-ink" : "text-muted"
                }`}
              >
                <span className="relative">
                  <Icon aria-hidden size={24} strokeWidth={active ? 2.25 : 1.75} />
                  {showBadge && (
                    <span className="absolute -top-xs -right-sm flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-[5px] text-badge text-on-accent ring-2 ring-canvas tabular-nums">
                      {yourTurnCount}
                    </span>
                  )}
                </span>
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
