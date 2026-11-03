import { NextResponse } from "next/server";
import { resolveBrowserRuntimeUrl, runtimeHealth } from "@/lib/server/browser/runtime-client";

export const runtime = "nodejs";

export async function GET() {
  const url = resolveBrowserRuntimeUrl();
  if (!url) {
    return NextResponse.json({
      ok: true,
      data: { connected: false, runtimeUrl: null as string | null },
    });
  }
  const connected = await runtimeHealth();
  return NextResponse.json({
    ok: true,
    data: { connected, runtimeUrl: url },
  });
}
