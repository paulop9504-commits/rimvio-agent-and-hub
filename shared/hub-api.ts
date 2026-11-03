/** Wire format for frontend ↔ backend API routes. */

export type ApiErrorCode =
  | "not_implemented"
  | "unauthorized"
  | "validation_error"
  | "backend_error"
  | "ai_error";

export type ApiErrorBody = {
  ok: false;
  code: ApiErrorCode;
  message: string;
  /** True when route is a contract stub waiting for backend/AI */
  stub?: boolean;
  details?: Record<string, unknown>;
};

export type ApiOkBody<T> = {
  ok: true;
  data: T;
};

export type ApiBody<T> = ApiOkBody<T> | ApiErrorBody;

export function isApiOk<T>(body: ApiBody<T>): body is ApiOkBody<T> {
  return body.ok === true;
}
