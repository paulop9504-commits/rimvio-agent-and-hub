import { NextResponse } from "next/server";
import { demoDiscover, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";
import { mvpNotImplemented } from "@/lib/server/mvp/stub-response";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoDiscover() });
  }

  return mvpNotImplemented(
    "Hub discovery — backend: public CapabilityManifest index search.",
    { contract: "DiscoverCapabilitiesRequest → DiscoverCapabilitiesResponse", query: q },
  );
}
