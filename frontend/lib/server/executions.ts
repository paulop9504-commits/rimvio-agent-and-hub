import { createSupabaseServerClient } from "@/lib/server/supabase";
import type { Action, Execution, ExecutionLog, Loop } from "@/lib/types/domain";

export type ExecutionListItem = Execution & {
  loop: Pick<Loop, "id" | "title"> | null;
  action: Pick<Action, "id" | "key" | "title"> | null;
};

export type ExecutionDetail = Execution & {
  loop: Loop | null;
  action: Action | null;
  logs: ExecutionLog[];
};

export async function listOwnExecutions(): Promise<ExecutionListItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return [];
  }
  const { data, error } = await supabase
    .from("executions")
    .select(
      `
      id, loop_id, action_id, owner_id, status, started_at, completed_at, created_at, updated_at,
      loop:loops ( id, title ),
      action:actions ( id, key, title )
    `,
    )
    .eq("owner_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) {
    return [];
  }
  return data.map(normalizeExecutionRow);
}

export async function getExecutionById(id: string): Promise<ExecutionDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return null;
  }
  const { data, error } = await supabase
    .from("executions")
    .select(
      `
      id, loop_id, action_id, owner_id, status, started_at, completed_at, created_at, updated_at,
      loop:loops ( id, owner_id, title, goal, status, created_at, updated_at ),
      action:actions ( id, capability_id, owner_id, key, title, description, created_at, updated_at )
    `,
    )
    .eq("id", id)
    .eq("owner_id", auth.user.id)
    .maybeSingle();
  if (error || !data) {
    return null;
  }
  const base = normalizeExecutionRow(data);
  const { data: logs } = await supabase
    .from("execution_logs")
    .select("id, execution_id, owner_id, level, message, payload, created_at")
    .eq("execution_id", id)
    .order("created_at", { ascending: true });
  const loopRaw = data.loop as Loop | Loop[] | null;
  const actionRaw = data.action as Action | Action[] | null;
  return {
    ...base,
    loop: Array.isArray(loopRaw) ? (loopRaw[0] ?? null) : loopRaw,
    action: Array.isArray(actionRaw) ? (actionRaw[0] ?? null) : actionRaw,
    logs: (logs ?? []) as ExecutionLog[],
  };
}

function normalizeExecutionRow(row: Record<string, unknown>): ExecutionListItem {
  const loopRaw = row.loop as Pick<Loop, "id" | "title"> | Pick<Loop, "id" | "title">[] | null;
  const actionRaw = row.action as Pick<Action, "id" | "key" | "title"> | Pick<Action, "id" | "key" | "title">[] | null;
  const { loop: _l, action: _a, ...execution } = row;
  return {
    ...(execution as Execution),
    loop: Array.isArray(loopRaw) ? (loopRaw[0] ?? null) : loopRaw,
    action: Array.isArray(actionRaw) ? (actionRaw[0] ?? null) : actionRaw,
  };
}
