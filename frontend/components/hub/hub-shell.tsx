import { HubShellClient } from "@/components/hub/hub-shell-client";
import { getCurrentProfile, getSessionUser } from "@/lib/server/auth";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export async function HubShell({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const user = configured ? await getSessionUser() : null;
  const profile = configured ? await getCurrentProfile() : null;
  const displayName = profile?.display_name?.trim() || user?.email?.split("@")[0] || "Guest";

  return (
    <HubShellClient
      configured={configured}
      displayName={displayName}
      isLoggedIn={Boolean(user)}
    >
      {children}
    </HubShellClient>
  );
}
