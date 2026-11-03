/** Capability manifest — Agent discovery contract (Developer). */

import type { CapabilityId } from "./capability.js";
import type { InstructionId } from "./instruction.js";
import type { DomainKnowledgeId } from "./domain-knowledge.js";

export type CapabilityRuntimeKind = "browser" | "api" | "local";

export type CapabilityManifest = {
  capabilityId: CapabilityId;
  key: string;
  title: string;
  description: string;
  whenToUse: string;
  runtime: CapabilityRuntimeKind;
  inputSchemaId: string;
  outputSchemaId: string;
  /** Linked Creator assets — many instructions can reference one capability */
  linkedInstructionIds: InstructionId[];
  linkedDomainIds: DomainKnowledgeId[];
  approvalRequired: boolean;
  keywords: string[];
  version: string;
};

export type DiscoverCapabilitiesRequest = {
  query: string;
  limit?: number;
};

export type DiscoverCapabilitiesHit = {
  manifest: CapabilityManifest;
  trustTier: "community" | "tested" | "verified" | "trusted_publisher";
  publisherLabel: string;
};

export type DiscoverCapabilitiesResponse = {
  hits: DiscoverCapabilitiesHit[];
};
