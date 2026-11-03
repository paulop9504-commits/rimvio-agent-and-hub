import { Suspense } from "react";
import { HubHomeClient } from "@/components/hub/hub-home-client";
import { buildHubCatalog } from "@/lib/hub/catalog";
import { listOwnActions } from "@/lib/server/actions";
import { listOwnCapabilities } from "@/lib/server/capabilities";
import { isSupabaseConfigured } from "@/lib/server/supabase";

function HubHomeFallback() {
  return (
    <div className="mx-auto max-w-[1400px] animate-pulse space-y-6 px-1 py-4">
      <div className="h-48 rounded-2xl bg-white/[0.04]" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-9 w-28 rounded-full bg-white/[0.04]" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-52 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}

export default async function HubHomePage() {
  const configured = isSupabaseConfigured();
  const [capabilities, actions] = configured
    ? await Promise.all([
        listOwnCapabilities().catch(() => []),
        listOwnActions().catch(() => []),
      ])
    : [[], []];

  const catalog = buildHubCatalog(capabilities, actions, { includeSeed: true });

  return (
    <Suspense fallback={<HubHomeFallback />}>
      <HubHomeClient items={catalog} registerHref="/actions/new" />
    </Suspense>
  );
}
