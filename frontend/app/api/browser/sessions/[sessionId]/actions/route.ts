import { NextResponse } from "next/server";
import type { PostLiveBrowserActionRequest } from "@rimvio/shared";
import { runtimePostAction, resolveBrowserRuntimeUrl } from "@/lib/server/browser/runtime-client";

export const runtime = "nodejs";
export const maxDuration = 60;

type Params = { params: Promise<{ sessionId: string }> };

export async function POST(request: Request, { params }: Params) {
  const { sessionId } = await params;
  if (!resolveBrowserRuntimeUrl()) {
    return NextResponse.json(
      { ok: false, code: "runtime_unavailable", message: "Browser Runtime 미연결" },
      { status: 503 },
    );
  }

  let body: PostLiveBrowserActionRequest;
  try {
    body = (await request.json()) as PostLiveBrowserActionRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.action) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "action is required" },
      { status: 400 },
    );
  }

  try {
    const result = await runtimePostAction(sessionId, body);
    if (!result) {
      return NextResponse.json(
        { ok: false, code: "not_found", message: "session not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_error",
        message: err instanceof Error ? err.message : "action_failed",
      },
      { status: 502 },
    );
  }
}
