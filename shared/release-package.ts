/** Release package — published bundle on Hub (Domain + Instruction + Capability + Evidence). */

import type { CapabilityId } from "./capability.js";
import type { DomainKnowledgeId } from "./domain-knowledge.js";
import type { InstructionId } from "./instruction.js";

export type ReleasePackageId = string;

export type ReleasePackageStatus = "draft" | "testing" | "published" | "deprecated";

export type ReleasePackage = {
  id: ReleasePackageId;
  title: string;
  description: string;
  status: ReleasePackageStatus;
  version: string;
  domainId: DomainKnowledgeId;
  instructionId: InstructionId;
  capabilityId: CapabilityId;
  /** Verification record ids — backend SSOT */
  evidenceIds: string[];
  publisherIds: {
    domainOwnerId: string;
    instructionOwnerId: string;
    capabilityOwnerId: string;
  };
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PublishReleasePackageRequest = {
  title: string;
  description?: string;
  domainId: DomainKnowledgeId;
  instructionId: InstructionId;
  capabilityId: CapabilityId;
  evidenceIds?: string[];
};
