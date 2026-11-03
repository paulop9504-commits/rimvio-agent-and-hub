import { NextResponse } from "next/server";
import { runtimeGetSession, resolveBrowserRuntimeUrl } from "@/lib/server/browser/runtime-client";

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
    const session = await runtimeGetSession(sessionId);
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "not_found", message: "session not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, data: { session } });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "runtime_error",
        message: err instanceof Error ? err.message : "poll_failed",
      },
      { status: 502 },
    );
  }
}
