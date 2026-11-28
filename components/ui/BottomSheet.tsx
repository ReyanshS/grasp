"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Shown at the top of the sheet and used as its accessible name. */
  title: string;
  children: ReactNode;
};

/** Share of the sheet's height you drag down before it closes (DESIGN.md: 30%). */
const DISMISS_RATIO = 0.3;

/**
 * Bottom sheet built on <dialog>, which gives focus trapping, Escape to close and an inert page.
 * Tap the scrim or drag the handle down to dismiss.
 */
export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const drag = useRef<{ startY: number; dy: number } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal() focuses the first button, which shows a focus ring after a tap.
      // Start on the title instead: no ring, and screen readers begin with the sheet's name.
      titleRef.current?.focus({ preventScroll: true });
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function setOffset(dy: number | null) {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.style.transform = dy === null ? "" : `translateY(${dy}px)`;
    dialog.style.transition = dy === null ? "" : "none";
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    drag.current = { startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, event.clientY - drag.current.startY);
    setOffset(drag.current.dy);
  }

  function onPointerUp() {
    const dialog = dialogRef.current;
    const state = drag.current;
    drag.current = null;
    setOffset(null);
    if (dialog && state && state.dy > dialog.offsetHeight * DISMISS_RATIO) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself (not its content) is a click on the scrim.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div
          className="flex shrink-0 touch-none justify-center pt-sm pb-md"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span aria-hidden className="h-xs w-[36px] rounded-full bg-border-strong" />
        </div>
        <h2 ref={titleRef} tabIndex={-1} className="px-base pb-sm text-title-md text-ink outline-none">
          {title}
        </h2>
        <div className="overflow-y-auto px-base pb-[calc(var(--spacing-lg)+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}
