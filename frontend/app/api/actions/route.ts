import { NextResponse } from "next/server";
import { createAction, listOwnActions, type CreateActionInput } from "@/lib/server/actions";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "supabase_not_configured", actions: [] }, { status: 503 });
  }
  const actions = await listOwnActions();
  return NextResponse.json({ actions });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }
  let body: CreateActionInput;
  try {
    body = (await request.json()) as CreateActionInput;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.capabilityId?.trim() || !body.key?.trim() || !body.title?.trim()) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  const action = await createAction(body);
  if (!action) {
    return NextResponse.json({ error: "unauthorized_or_failed" }, { status: 401 });
  }
  return NextResponse.json({ action }, { status: 201 });
}
