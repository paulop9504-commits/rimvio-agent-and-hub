import {
  executionStatusLabel,
  executionStatusTone,
  type ExecutionStatusTone,
} from "@/lib/hub/execution-status";
import type { ExecutionStatus } from "@/lib/types/domain";

const toneClass: Record<ExecutionStatusTone, string> = {
  neutral: "bg-zinc-800 text-zinc-300 ring-zinc-700",
  active: "bg-violet-500/15 text-violet-200 ring-violet-500/30",
  success: "bg-emerald-500/15 text-emerald-200 ring-emerald-500/30",
  danger: "bg-red-500/15 text-red-200 ring-red-500/30",
  warning: "bg-amber-500/15 text-amber-200 ring-amber-500/30",
};

export function HubExecutionStatusBadge({ status }: { status: ExecutionStatus }) {
  const tone = executionStatusTone(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClass[tone]}`}
    >
      {executionStatusLabel(status)}
    </span>
  );
}

export function HubRegistryBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: ExecutionStatusTone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClass[tone]}`}
    >
      {label}
    </span>
  );
}
