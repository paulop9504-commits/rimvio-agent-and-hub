import { NextResponse } from "next/server";
import { runtimeGetRecording, resolveBrowserRuntimeUrl } from "@/lib/server/browser/runtime-client";

export const runtime = "nodejs";

type Params = { params: Promise<{ sessionId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { sessionId } = await params;
  if (!resolveBrowserRuntimeUrl()) {
    return NextResponse.json(
      { ok: false, code: "runtime_unavailable", message: "Browser Runtime 미연결" },
      { status: 503 },
    );
  }
  try {
    const recording = await runtimeGetRecording(sessionId);
    if (!recording) {
      return NextResponse.json(
        { ok: false, code: "not_found", message: "session not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, data: { recording } });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_error",
        message: err instanceof Error ? err.message : "recording_failed",
      },
      { status: 502 },
    );
  }
}
