import { HubCatalogGrid } from "@/components/hub/hub-catalog-grid";
import { HubHomeHero } from "@/components/hub/hub-home-hero";
import { HubStatRow } from "@/components/hub/hub-stat-row";
import { buildHubCatalog, countCatalogByKind } from "@/lib/hub/catalog";
import { hubCopy } from "@/lib/hub/copy-ko";
import { listOwnActions } from "@/lib/server/actions";
import { listOwnCapabilities } from "@/lib/server/capabilities";
import { isSupabaseConfigured } from "@/lib/server/supabase";

export default async function HubHomePage() {
  const configured = isSupabaseConfigured();
  const [capabilities, actions] = configured
    ? await Promise.all([
        listOwnCapabilities().catch(() => []),
        listOwnActions().catch(() => []),
      ])
    : [[], []];

  const catalog = buildHubCatalog(capabilities, actions, { includeSeed: true });
  const counts = countCatalogByKind(catalog);

  const stats = [
    { label: hubCopy.home.statTotal, value: counts.total, href: "/" },
    { label: hubCopy.home.statInstruction, value: counts.instruction, href: "/instructions" },
    {
      label: hubCopy.home.statCapability,
      value: counts.capability,
      href: "/capabilities",
    },
    { label: hubCopy.home.statDomain, value: counts.domain },
  ];

  return (
    <>
      <HubHomeHero registerHref="/actions/new" />
      <div className="mt-8">
        <HubStatRow stats={stats} />
      </div>
      <HubCatalogGrid items={catalog} />
    </>
  );
}
