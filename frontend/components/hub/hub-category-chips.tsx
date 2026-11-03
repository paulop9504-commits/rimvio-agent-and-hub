"use client";

import { hubCopy } from "@/lib/hub/copy-ko";
import type { HubCatalogKind, HubCategoryCounts } from "@/lib/hub/catalog";

export type HubCategoryTab = "all" | HubCatalogKind;

type ChipDef = { id: HubCategoryTab; label: string; countKey: keyof HubCategoryCounts };

const CHIP_DEFS: ChipDef[] = [
  { id: "all", label: hubCopy.home.tabAll, countKey: "total" },
  { id: "instruction", label: hubCopy.home.tabInstruction, countKey: "instruction" },
  { id: "capability", label: hubCopy.home.tabCapability, countKey: "capability" },
  { id: "tool", label: hubCopy.home.tabTool, countKey: "tool" },
  { id: "domain", label: hubCopy.home.tabDomain, countKey: "domain" },
  { id: "runtime", label: hubCopy.home.tabRuntime, countKey: "runtime" },
  { id: "harness", label: hubCopy.home.tabHarness, countKey: "harness" },
];

export function HubCategoryChips({
  active,
  counts,
  onChange,
}: {
  active: HubCategoryTab;
  counts: HubCategoryCounts;
  onChange: (tab: HubCategoryTab) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {CHIP_DEFS.map((chip) => {
        const isActive = active === chip.id;
        const count = counts[chip.countKey];
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => onChange(chip.id)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              isActive
                ? "bg-violet-600 font-medium text-white shadow-[0_0_20px_rgba(124,58,237,0.35)]"
                : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/15 hover:text-zinc-200"
            }`}
          >
            {chip.label}{" "}
            <span className={isActive ? "text-violet-200/90" : "text-zinc-500"}>({count})</span>
          </button>
        );
      })}
    </div>
  );
}
