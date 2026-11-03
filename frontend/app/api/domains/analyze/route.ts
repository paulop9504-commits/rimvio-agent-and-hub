import { NextResponse } from "next/server";
import type { AnalyzeDomainRequest } from "@rimvio/shared";
import { analyzePublicUrl } from "@/lib/server/domains/analyze-url";
import { demoAnalyzeDomain, isMvpStubEnabled } from "@/lib/server/mvp/demo-fixtures";

export async function POST(request: Request) {
  let body: AnalyzeDomainRequest;
  try {
    body = (await request.json()) as AnalyzeDomainRequest;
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

  const url = body.url.trim();

  if (isMvpStubEnabled()) {
    return NextResponse.json({ ok: true, data: demoAnalyzeDomain(url) });
  }

  try {
    const data = await analyzePublicUrl(url);
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message === "invalid_or_private_url"
          ? "공개 http(s) URL만 분석할 수 있습니다."
          : err.message.startsWith("fetch_failed")
            ? `페이지를 가져오지 못했습니다 (${err.message.replace("fetch_failed_", "")}).`
            : err.name === "AbortError"
              ? "요청 시간이 초과되었습니다."
              : err.message
        : "분석에 실패했습니다.";
    return NextResponse.json(
      { ok: false, code: "analyze_failed", message },
      { status: 502 },
    );
  }
}
