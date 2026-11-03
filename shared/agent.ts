/** Agent contract — plan → execute → verify boundary (no second runtime). */

import type { CapabilityActionRef } from "./capability.js";
import type { ExecutionId, ExecutionStatus, LoopId } from "./execution.js";
import type { VerificationVerdict } from "./verification.js";

export type AgentStage =
  | "observe"
  | "judge"
  | "plan"
  | "execute"
  | "verify"
  | "repair"
  | "commit";

export type AgentRun = {
  id: string;
  loopId: LoopId;
  stage: AgentStage;
  proposedAction: CapabilityActionRef | null;
  lastExecutionId: ExecutionId | null;
  lastVerdict: VerificationVerdict | null;
  updatedAt: string;
};

export type AgentCommand =
  | { kind: "start_loop"; loopId: LoopId; goal: string }
  | { kind: "run_action"; loopId: LoopId; action: CapabilityActionRef }
  | { kind: "verify"; executionId: ExecutionId }
  | { kind: "cancel"; executionId: ExecutionId };

/** MVP agent run — backend resolves release package + composes assets */
export type AgentRunRequest = {
  utterance: string;
  /** If set, skip discovery and use this published bundle */
  releasePackageId?: string;
};

export type ProductCompareRow = {
  productId: string;
  title: string;
  priceKrw: number;
  volumeLabel: string;
  shippingFeeKrw: number | null;
  score: number;
  rationale: string;
};

export type AgentRunResult = {
  runId: string;
  executionId: string;
  status: ExecutionStatus;
  stage: AgentStage;
  /** Structured output for MVP compare scenario */
  compareRows?: ProductCompareRow[];
  evidenceUrls?: string[];
  needsHumanApproval?: boolean;
  humanApprovalReason?: string;
};

export function nextStageAfterExecute(verdict: VerificationVerdict): AgentStage {
  if (verdict === "pass") {
    return "commit";
  }
  if (verdict === "needs_human") {
    return "verify";
  }
  return "repair";
}
