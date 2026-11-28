import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body: string;
  /** The one next step. Every finished empty state should have one. */
  action?: React.ReactNode;
};

export function EmptyState({ icon: Icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-lg py-xxl text-center">
      <Icon aria-hidden size={48} strokeWidth={1.75} className="text-muted" />
      <h2 className="mt-base text-title-md text-ink">{title}</h2>
      <p className="mt-xs max-w-[40ch] text-body-sm text-muted">{body}</p>
      {action && <div className="mt-lg w-full">{action}</div>}
    </div>
  );
}
