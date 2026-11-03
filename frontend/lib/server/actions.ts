import { createSupabaseServerClient } from "@/lib/server/supabase";
import type { Action, Capability } from "@/lib/types/domain";

export type ActionWithCapability = Action & {
  capability: Pick<Capability, "id" | "key" | "title"> | null;
};

export async function listOwnActions(): Promise<ActionWithCapability[]> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return [];
  }
  const { data, error } = await supabase
    .from("actions")
    .select(
      `
      id, capability_id, owner_id, key, title, description, created_at, updated_at,
      capability:capabilities ( id, key, title )
    `,
    )
    .eq("owner_id", auth.user.id)
    .order("updated_at", { ascending: false });
  if (error || !data) {
    return [];
  }
  return data.map((row) => {
    const capabilityRaw = row.capability as
      | Pick<Capability, "id" | "key" | "title">
      | Pick<Capability, "id" | "key" | "title">[]
      | null;
    const capability = Array.isArray(capabilityRaw)
      ? (capabilityRaw[0] ?? null)
      : capabilityRaw;
    const { capability: _c, ...action } = row;
    return { ...(action as Action), capability };
  });
}

export async function getActionById(id: string): Promise<ActionWithCapability | null> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return null;
  }
  const { data, error } = await supabase
    .from("actions")
    .select(
      `
      id, capability_id, owner_id, key, title, description, created_at, updated_at,
      capability:capabilities ( id, key, title )
    `,
    )
    .eq("id", id)
    .eq("owner_id", auth.user.id)
    .maybeSingle();
  if (error || !data) {
    return null;
  }
  const capabilityRaw = data.capability as
    | Pick<Capability, "id" | "key" | "title">
    | Pick<Capability, "id" | "key" | "title">[]
    | null;
  const capability = Array.isArray(capabilityRaw)
    ? (capabilityRaw[0] ?? null)
    : capabilityRaw;
  const { capability: _c, ...action } = data;
  return { ...(action as Action), capability };
}

export type CreateActionInput = {
  capabilityId: string;
  key: string;
  title: string;
  description?: string | null;
};

export async function createAction(input: CreateActionInput): Promise<Action | null> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return null;
  }
  const { data, error } = await supabase
    .from("actions")
    .insert({
      capability_id: input.capabilityId,
      owner_id: auth.user.id,
      key: input.key.trim(),
      title: input.title.trim(),
      description: input.description?.trim() || null,
    })
    .select("id, capability_id, owner_id, key, title, description, created_at, updated_at")
    .single();
  if (error || !data) {
    return null;
  }
  return data as Action;
}

export type UpdateActionInput = {
  title?: string;
  description?: string | null;
};

export async function updateAction(
  id: string,
  input: UpdateActionInput,
): Promise<Action | null> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return null;
  }
  const patch: Record<string, string | null> = {};
  if (input.title !== undefined) {
    patch.title = input.title.trim();
  }
  if (input.description !== undefined) {
    patch.description = input.description?.trim() || null;
  }
  if (Object.keys(patch).length === 0) {
    const existing = await getActionById(id);
    if (!existing) {
      return null;
    }
    const { capability: _c, ...action } = existing;
    return action;
  }
  const { data, error } = await supabase
    .from("actions")
    .update(patch)
    .eq("id", id)
    .eq("owner_id", auth.user.id)
    .select("id, capability_id, owner_id, key, title, description, created_at, updated_at")
    .single();
  if (error || !data) {
    return null;
  }
  return data as Action;
}
