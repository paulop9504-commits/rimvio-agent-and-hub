import { NextResponse } from "next/server";
import { getActionById, updateAction, type UpdateActionInput } from "@/lib/server/actions";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }
  const { id } = await context.params;
  const action = await getActionById(id);
  if (!action) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ action });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }
  const { id } = await context.params;
  let body: UpdateActionInput;
  try {
    body = (await request.json()) as UpdateActionInput;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const action = await updateAction(id, body);
  if (!action) {
    return NextResponse.json({ error: "not_found_or_unauthorized" }, { status: 404 });
  }
  return NextResponse.json({ action });
}
