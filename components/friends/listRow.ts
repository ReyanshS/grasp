/**
 * list-row: at least 64px, 12px/16px padding, hairline-soft divider inset 16px (none after the last row).
 * Trailing filled buttons, pills and text end at the 16px gutter. A trailing unfilled 44px icon button
 * adds -mr-sm so its glyph (not its invisible hit area) lines up with the gutter.
 */
export const LIST_ROW =
  "relative flex min-h-[64px] items-center gap-md py-md px-base after:absolute after:right-0 after:bottom-0 after:left-base after:h-px after:bg-hairline-soft last:after:hidden";
