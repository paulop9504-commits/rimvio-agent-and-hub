import type {
  AgentRunResult,
  AnalyzeDomainResponse,
  CompileInstructionResponse,
  DiscoverCapabilitiesResponse,
  ReleasePackage,
} from "@rimvio/shared";

const now = () => new Date().toISOString();

export function demoAnalyzeDomain(url: string): AnalyzeDomainResponse {
  return {
    domain: {
      id: "demo-domain-coupang",
      ownerId: "demo-creator",
      siteUrl: url,
      siteHost: "www.coupang.com",
      title: "쿠팡",
      status: "analyzed",
      version: "0.1.0",
      createdAt: now(),
      updatedAt: now(),
      pages: [
        {
          url: `${url.replace(/\/$/, "")}/np/search`,
          title: "쿠팡 검색",
          actionLabels: [
            { id: "search-input", label: "검색어 입력", role: "search", selectorHint: "input[name=q]" },
            { id: "search-submit", label: "검색", role: "button" },
            { id: "product-list", label: "상품 목록", role: "list" },
          ],
        },
      ],
      elements: [
        {
          id: "search-input",
          pageUrl: url,
          nativeLabel: "검색",
          label: "상품 검색",
          semantic: "product_search",
          selectorHint: "input[name=q]",
          interactions: ["type", "read"],
          status: "ai_suggested",
        },
        {
          id: "search-submit",
          pageUrl: url,
          nativeLabel: "검색",
          label: "검색 실행",
          semantic: "search_execute",
          selectorHint: "button.search",
          interactions: ["click"],
          status: "ai_suggested",
        },
      ],
      siteActions: [],
      procedureBundles: [],
      knowledgeAtoms: [],
    },
  };
}

export function demoCompileInstruction(): CompileInstructionResponse {
  return {
    instruction: {
      id: "demo-instruction-water",
      title: "쿠팡 생수 검색·비교",
      domainId: "demo-domain-coupang",
      status: "ready_for_test",
      version: "0.1.0",
      updatedAt: now(),
      naturalLanguageDraft: "생수 검색 후 500ml 환산 가격·배송비로 비교",
      steps: [
        { id: "s1", order: 1, title: "검색", description: "「생수」로 검색한다." },
        { id: "s2", order: 2, title: "후보 수집", description: "상위 N개 상품 정보를 읽는다." },
        { id: "s3", order: 3, title: "비교", description: "용량·가격·배송비로 점수화한다." },
      ],
      compareRules: {
        priceWeight: 0.5,
        volumeWeight: 0.3,
        shippingWeight: 0.2,
        notes: "MVP demo fixture",
      },
    },
  };
}

export function demoDiscover(): DiscoverCapabilitiesResponse {
  return {
    hits: [
      {
        manifest: {
          capabilityId: "demo-cap-search",
          key: "coupang.product.search",
          title: "쿠팡 상품 검색",
          description: "Browser Runtime에서 쿠팡 검색 실행",
          whenToUse: "쿠팡에서 상품 검색·목록 추출",
          runtime: "browser",
          inputSchemaId: "coupang.search.v1",
          outputSchemaId: "coupang.search_result.v1",
          linkedInstructionIds: ["demo-instruction-water"],
          linkedDomainIds: ["demo-domain-coupang"],
          approvalRequired: false,
          keywords: ["coupang", "search", "생수"],
          version: "0.1.0",
        },
        trustTier: "verified",
        publisherLabel: "demo-developer",
      },
    ],
  };
}

export function demoReleasePackage(): ReleasePackage {
  return {
    id: "demo-release-water",
    title: "쿠팡 생수 비교 (MVP)",
    description: "Domain + Instruction + Capability bundle",
    status: "published",
    version: "0.1.0",
    domainId: "demo-domain-coupang",
    instructionId: "demo-instruction-water",
    capabilityId: "demo-cap-search",
    evidenceIds: ["demo-evidence-1"],
    publisherIds: {
      domainOwnerId: "demo-creator-a",
      instructionOwnerId: "demo-creator-b",
      capabilityOwnerId: "demo-developer",
    },
    publishedAt: now(),
    createdAt: now(),
    updatedAt: now(),
  };
}

export function demoAgentRun(runId: string): AgentRunResult {
  return {
    runId,
    executionId: `exec-${runId}`,
    status: "completed",
    stage: "verify",
    needsHumanApproval: true,
    humanApprovalReason: "구매·결제는 사용자 승인 후에만 진행합니다.",
    evidenceUrls: ["/api/health"],
    compareRows: [
      {
        productId: "1",
        title: "데모 생수 A 500ml×24",
        priceKrw: 15900,
        volumeLabel: "500ml×24",
        shippingFeeKrw: 0,
        score: 92,
        rationale: "500ml 단가 + 로켓 무료배송",
      },
      {
        productId: "2",
        title: "데모 생수 B 2L×6",
        priceKrw: 14200,
        volumeLabel: "2L×6",
        shippingFeeKrw: 3000,
        score: 78,
        rationale: "배송비 포함 시 단가 상승",
      },
    ],
  };
}

export function isMvpStubEnabled(): boolean {
  return process.env.MVP_STUB === "1" || process.env.NEXT_PUBLIC_MVP_STUB === "1";
}
