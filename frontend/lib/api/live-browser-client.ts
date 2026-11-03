import type {
  CreateLiveBrowserSessionRequest,
  CreateLiveBrowserSessionResponse,
  GetLiveBrowserRecordingResponse,
  GetLiveBrowserSessionResponse,
  PostLiveBrowserActionRequest,
  PostLiveBrowserActionResponse,
  ApiBody,
} from "@rimvio/shared";

async function parseApi<T>(res: Response): Promise<ApiBody<T>> {
  return (await res.json()) as ApiBody<T>;
}

export async function createLiveBrowserSession(
  input: CreateLiveBrowserSessionRequest,
): Promise<ApiBody<CreateLiveBrowserSessionResponse>> {
  const res = await fetch("/api/browser/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<CreateLiveBrowserSessionResponse>(res);
}

export async function getLiveBrowserSession(
  sessionId: string,
): Promise<ApiBody<GetLiveBrowserSessionResponse>> {
  const res = await fetch(`/api/browser/sessions/${encodeURIComponent(sessionId)}`, {
    cache: "no-store",
  });
  return parseApi<GetLiveBrowserSessionResponse>(res);
}

export async function postLiveBrowserAction(
  sessionId: string,
  input: PostLiveBrowserActionRequest,
): Promise<ApiBody<PostLiveBrowserActionResponse>> {
  const res = await fetch(`/api/browser/sessions/${encodeURIComponent(sessionId)}/actions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseApi<PostLiveBrowserActionResponse>(res);
}

export async function getLiveBrowserRecording(
  sessionId: string,
): Promise<ApiBody<GetLiveBrowserRecordingResponse>> {
  const res = await fetch(`/api/browser/sessions/${encodeURIComponent(sessionId)}/recording`, {
    cache: "no-store",
  });
  return parseApi<GetLiveBrowserRecordingResponse>(res);
}
