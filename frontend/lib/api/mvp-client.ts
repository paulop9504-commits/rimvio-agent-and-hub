import type {
  AgentRunRequest,
  AgentRunResult,
  AnalyzeDomainRequest,
  AnalyzeDomainResponse,
  ApiBody,
  CompileInstructionRequest,
  CompileInstructionResponse,
  DiscoverCapabilitiesResponse,
  PublishReleasePackageRequest,
  ReleasePackage,
} from "@rimvio/shared";

async function parseApi<T>(res: Response): Promise<ApiBody<T>> {
  const body = (await res.json()) as ApiBody<T>;
  return body;
}

export async function analyzeDomain(
  input: AnalyzeDomainRequest,
): Promise<ApiBody<AnalyzeDomainResponse>> {
  const res = await fetch("/api/domains/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<AnalyzeDomainResponse>(res);
}

export async function compileInstruction(
  input: CompileInstructionRequest,
): Promise<ApiBody<CompileInstructionResponse>> {
  const res = await fetch("/api/instructions/compile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<CompileInstructionResponse>(res);
}

export async function discoverCapabilities(
  query: string,
): Promise<ApiBody<DiscoverCapabilitiesResponse>> {
  const params = new URLSearchParams({ q: query });
  const res = await fetch(`/api/hub/discover?${params}`);
  return parseApi<DiscoverCapabilitiesResponse>(res);
}

export async function publishReleasePackage(
  input: PublishReleasePackageRequest,
): Promise<ApiBody<ReleasePackage>> {
  const res = await fetch("/api/release-packages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<ReleasePackage>(res);
}

export async function startAgentRun(
  input: AgentRunRequest,
): Promise<ApiBody<AgentRunResult>> {
  const res = await fetch("/api/agent/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<AgentRunResult>(res);
}

export async function getAgentRun(runId: string): Promise<ApiBody<AgentRunResult>> {
  const res = await fetch(`/api/agent/runs/${encodeURIComponent(runId)}`);
  return parseApi<AgentRunResult>(res);
}
