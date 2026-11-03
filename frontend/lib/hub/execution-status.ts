import type { ExecutionStatus } from "@/lib/types/domain";

export type ExecutionStatusTone = "neutral" | "active" | "success" | "danger" | "warning";

const LABELS: Record<ExecutionStatus, string> = {
  queued: "대기",
  running: "실행 중",
  waiting: "승인 대기",
  completed: "완료",
  failed: "실패",
  cancelled: "취소",
};

const TONES: Record<ExecutionStatus, ExecutionStatusTone> = {
  queued: "neutral",
  running: "active",
  waiting: "warning",
  completed: "success",
  failed: "danger",
  cancelled: "neutral",
};

export function executionStatusLabel(status: ExecutionStatus): string {
  return LABELS[status];
}

export function executionStatusTone(status: ExecutionStatus): ExecutionStatusTone {
  return TONES[status];
}
