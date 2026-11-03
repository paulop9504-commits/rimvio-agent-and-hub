/** Instruction registry contract — Creator SSOT; Hub lists published items. */

export type InstructionStatus =
  | "draft"
  | "ready_for_test"
  | "testing"
  | "validated"
  | "published"
  | "deprecated";

export type InstructionId = string;

export type InstructionStep = {
  id: string;
  order: number;
  title: string;
  description: string;
  /** When this step applies — optional condition expression (backend) */
  when?: string;
};

export type InstructionSummary = {
  id: InstructionId;
  title: string;
  domainId: string;
  status: InstructionStatus;
  version: string;
  updatedAt: string;
};

/** Full document — Creator SSOT until published snapshot on Hub */
export type InstructionDocument = InstructionSummary & {
  naturalLanguageDraft: string;
  steps: InstructionStep[];
  /** Comparison / business rules (e.g. Coupang water MVP) */
  compareRules?: {
    priceWeight?: number;
    volumeWeight?: number;
    shippingWeight?: number;
    notes?: string;
  };
};

export type CompileInstructionRequest = {
  domainId: string;
  title: string;
  naturalLanguage: string;
};

export type CompileInstructionResponse = {
  instruction: InstructionDocument;
  /** AI job id when async */
  jobId?: string;
};

export function isInstructionPublished(status: InstructionStatus): boolean {
  return status === "published";
}

export function canPublishInstruction(status: InstructionStatus): boolean {
  return status === "validated";
}
