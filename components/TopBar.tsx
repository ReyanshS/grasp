"use client";

import { useEffect, useState } from "react";

type TopBarProps = {
  /** Shown centered. On tab screens it fades in once the large title scrolls away. */
  title?: string;
  /** Tab screens: hide the title until the page scrolls. Pushed screens: always show it. */
  titleOnScroll?: boolean;
  /** Back or close button. */
  left?: React.ReactNode;
  /** At most one action. */
  right?: React.ReactNode;
};

export function TopBar({ title, titleOnScroll = false, left, right }: TopBarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showTitle = !titleOnScroll || scrolled;

  return (
    <header
      className={`sticky top-0 z-10 bg-canvas pt-safe border-b transition-colors duration-(--duration-fast) ${
        scrolled ? "border-hairline" : "border-transparent"
      }`}
    >
      <div className="grid h-top-bar grid-cols-[minmax(var(--spacing-touch-min),1fr)_auto_minmax(var(--spacing-touch-min),1fr)] items-center px-xs">
        <div className="flex justify-start">{left}</div>
        {/* Tab screens repeat the large title here, so it's hidden from screen readers there. */}
        <span
          aria-hidden={titleOnScroll}
          className={`truncate text-title-md transition-opacity duration-(--duration-base) ${
            showTitle ? "opacity-100" : "opacity-0"
          }`}
        >
          {title}
        </span>
        <div className="flex justify-end">{right}</div>
      </div>
    </header>
  );
}
