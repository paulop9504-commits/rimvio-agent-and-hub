/** Client-safe re-export (avoids barrel init order during Next prerender). */
export {
  computeTeachingProgress,
  defaultProcedureBundleForElement,
  generateTeachingQuestions,
  mergeProcedureBundles,
} from "../../../shared/dist/knowledge-teaching.js";

export {
  CREATOR_TEACHING_STEPS,
  KNOWLEDGE_UNIT_LABELS_KO,
} from "../../../shared/dist/knowledge-architecture.js";
