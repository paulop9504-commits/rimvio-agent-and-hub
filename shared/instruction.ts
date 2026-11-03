/** Instruction registry contract — Creator SSOT; Hub lists published items. */

export type InstructionStatus =
  | "draft"
  | "ready_for_test"
  | "testing"
  | "validated"
  | "published"
  | "deprecated";

export type InstructionId = string;

export type InstructionSummary = {
  id: InstructionId;
  title: string;
  domainId: string;
  status: InstructionStatus;
  version: string;
  updatedAt: string;
};

export function isInstructionPublished(status: InstructionStatus): boolean {
  return status === "published";
}

export function canPublishInstruction(status: InstructionStatus): boolean {
  return status === "validated";
}
