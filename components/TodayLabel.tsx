"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function formatToday(): string {
  // "Thursday, Nov 27" in the student's own time zone.
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(new Date());
}

/** Today's date in the user's local time zone. Renders nothing on the server to avoid a wrong-day flash. */
export function TodayLabel() {
  const label = useSyncExternalStore(subscribe, formatToday, () => "");
  return <span>{label || " "}</span>;
}
