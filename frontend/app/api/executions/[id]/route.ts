import { NextResponse } from "next/server";
import { getExecutionById } from "@/lib/server/executions";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }
  const { id } = await context.params;
  const execution = await getExecutionById(id);
  if (!execution) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ execution });
}
