export { hubDesignTokens } from "./tokens";
export { hubInformationArchitecture, type IaNode, type IaAudience } from "./ia";
export { hubUserFlows, type UserFlow, type FlowStep } from "./user-flows";
export { hubWireframes, type WireframeScreen, type WireframeBlock } from "./wireframes";
export { hubUxPrinciples, hubMvpJourney, type UxPrinciple } from "./ux";
export { hubPrototypeMap, type PrototypeEntry, type PrototypeStatus } from "./prototype";

export const designDeliverables = [
  { id: "ia", labelKo: "IA", labelEn: "Information Architecture" },
  { id: "flow", labelKo: "User Flow", labelEn: "User Flow" },
  { id: "wireframe", labelKo: "Wireframe", labelEn: "Wireframe" },
  { id: "ui", labelKo: "UI Design", labelEn: "UI Design" },
  { id: "ux", labelKo: "UX Design", labelEn: "UX Design" },
  { id: "prototype", labelKo: "Prototype", labelEn: "Prototype" },
  { id: "ds", labelKo: "Design System", labelEn: "Design System" },
] as const;
