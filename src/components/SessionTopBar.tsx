import type { ReactNode } from "react";
import { ProgressBar } from "@/components/PageHeader";

/** Close control + progress + status, shown above an exercise session. */
export function SessionTopBar({
  close,
  value,
  max,
  right,
}: {
  close: ReactNode;
  value: number;
  max: number;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-4 pb-3 pt-4">
      {close}
      <div className="min-w-0 flex-1">
        <ProgressBar value={value} max={max} label="Session progress" tone="success" />
      </div>
      {right}
    </div>
  );
}

export const iconButtonClass =
  "inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl text-muted-foreground hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";
