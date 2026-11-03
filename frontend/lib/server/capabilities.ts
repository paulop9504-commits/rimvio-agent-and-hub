import { createSupabaseServerClient } from "@/lib/server/supabase";
import type { Action, Capability } from "@/lib/types/domain";

export type CapabilityWithActions = Capability & { actions: Action[] };

export async function listOwnCapabilities(): Promise<Capability[]> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return [];
  }
  const { data, error } = await supabase
    .from("capabilities")
    .select("id, owner_id, key, title, description, created_at, updated_at")
    .eq("owner_id", auth.user.id)
    .order("updated_at", { ascending: false });
  if (error || !data) {
    return [];
  }
  return data as Capability[];
}

export async function getCapabilityById(id: string): Promise<CapabilityWithActions | null> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return null;
  }
  const { data: capability, error } = await supabase
    .from("capabilities")
    .select("id, owner_id, key, title, description, created_at, updated_at")
    .eq("id", id)
    .eq("owner_id", auth.user.id)
    .maybeSingle();
  if (error || !capability) {
    return null;
  }
  const { data: actions } = await supabase
    .from("actions")
    .select("id, capability_id, owner_id, key, title, description, created_at, updated_at")
    .eq("capability_id", id)
    .order("key", { ascending: true });
  return {
    ...(capability as Capability),
    actions: (actions ?? []) as Action[],
  };
}
