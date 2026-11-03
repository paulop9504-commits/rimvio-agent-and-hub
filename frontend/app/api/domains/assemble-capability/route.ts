import { NextResponse } from "next/server";
import { assembleCapabilityFromDomain, type AssembleCapabilityFromDomainRequest } from "@rimvio/shared";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: AssembleCapabilityFromDomainRequest;
  try {
    body = (await request.json()) as AssembleCapabilityFromDomainRequest;
  } catch {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!body.domain?.id) {
    return NextResponse.json(
      { ok: false, code: "validation_error", message: "domain is required" },
      { status: 400 },
    );
  }

  const data = assembleCapabilityFromDomain(body.domain);
  return NextResponse.json({ ok: true, data });
}
