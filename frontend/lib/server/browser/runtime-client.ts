import type {
  CreateLiveBrowserSessionRequest,
  LiveBrowserSession,
  PostLiveBrowserActionRequest,
  PostLiveBrowserActionResponse,
  LiveBrowserRecording,
} from "@rimvio/shared";

type RuntimeEnvelope<T> = { ok: true } & T | { ok: false; message?: string };

export function resolveBrowserRuntimeUrl(): string | null {
  const raw = process.env.BROWSER_RUNTIME_URL?.trim();
  return raw ? raw.replace(/\/$/, "") : null;
}

async function runtimeFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  const base = resolveBrowserRuntimeUrl();
  if (!base) {
    return null;
  }
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = (await res.json()) as RuntimeEnvelope<T>;
  if (!res.ok || !("ok" in body) || body.ok === false) {
    throw new Error(
      "message" in body && body.message ? String(body.message) : `runtime_${res.status}`,
    );
  }
  return body as T;
}

export async function runtimeCreateSession(
  input: CreateLiveBrowserSessionRequest,
): Promise<LiveBrowserSession | null> {
  const data = await runtimeFetch<{ session: LiveBrowserSession }>("/sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data?.session ?? null;
}

export async function runtimeGetSession(sessionId: string): Promise<LiveBrowserSession | null> {
  const data = await runtimeFetch<{ session: LiveBrowserSession }>(`/sessions/${sessionId}`);
  return data?.session ?? null;
}

export async function runtimePostAction(
  sessionId: string,
  input: PostLiveBrowserActionRequest,
): Promise<PostLiveBrowserActionResponse | null> {
  const data = await runtimeFetch<PostLiveBrowserActionResponse>(
    `/sessions/${sessionId}/actions`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return data;
}

export async function runtimeGetRecording(sessionId: string): Promise<LiveBrowserRecording | null> {
  const data = await runtimeFetch<{ recording: LiveBrowserRecording }>(
    `/sessions/${sessionId}/recording`,
  );
  return data?.recording ?? null;
}

export async function runtimeHealth(): Promise<boolean> {
  const base = resolveBrowserRuntimeUrl();
  if (!base) {
    return false;
  }
  try {
    const res = await fetch(`${base}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}
