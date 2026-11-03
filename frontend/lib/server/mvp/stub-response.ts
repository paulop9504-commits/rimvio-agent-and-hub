import { NextResponse } from "next/server";
import type { ApiErrorBody } from "@rimvio/shared";

export function mvpNotImplemented(
  message: string,
  details?: Record<string, unknown>,
  status = 501,
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      ok: false,
      code: "not_implemented",
      message,
      stub: true,
      details,
    },
    { status },
  );
}
