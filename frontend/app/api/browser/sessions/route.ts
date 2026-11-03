import { NextResponse } from "next/server";
import type { CreateLiveBrowserSessionRequest } from "@rimvio/shared";
import { runtimeCreateSession, resolveBrowserRuntimeUrl, runtimeHealth } from "@/lib/server/browser/runtime-client";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: CreateLiveBrowserSessionRequest;
  try {
    body = (await request.json()) as CreateLiveBrowserSessionRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.url?.trim()) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "url is required" },
      { status: 400 },
    );
  }

  const base = resolveBrowserRuntimeUrl();
  if (!base) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_unavailable",
        message:
          "Browser Runtime이 연결되지 않았습니다. BROWSER_RUNTIME_URL을 설정하고 @rimvio/browser-runtime을 실행하세요.",
      },
      { status: 503 },
    );
  }

  const healthy = await runtimeHealth();
  if (!healthy) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_unreachable",
        message: `Browser Runtime(${base})에 연결할 수 없습니다.`,
      },
      { status: 503 },
    );
  }

  try {
    const session = await runtimeCreateSession(body);
    if (!session) {
      throw new Error("empty_session");
    }
    return NextResponse.json({ ok: true, data: { session } });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_error",
        message: err instanceof Error ? err.message : "session_start_failed",
      },
      { status: 502 },
    );
  }
}
