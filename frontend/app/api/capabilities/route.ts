import { NextResponse } from "next/server";
import { listOwnCapabilities } from "@/lib/server/capabilities";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "supabase_not_configured", capabilities: [] },
      { status: 503 },
    );
  }
  const capabilities = await listOwnCapabilities();
  return NextResponse.json({ capabilities });
}
