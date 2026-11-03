"use client";

import Link from "next/link";
import { useState } from "react";
import { HubButton } from "@/components/design/hub-button";
import { HubInput } from "@/components/design/hub-input";
import {
  designDeliverables,
  hubDesignTokens,
  hubInformationArchitecture,
  hubMvpJourney,
  hubPrototypeMap,
  hubUserFlows,
  hubUxPrinciples,
  hubWireframes,
  type IaNode,
} from "@/lib/design";

function IaTreeNode({ node, depth = 0 }: { node: IaNode; depth?: number }) {
  return (
    <li className="mt-1">
      <div className="flex flex-wrap items-center gap-2" style={{ paddingLeft: depth * 12 }}>
        <span className="text-[10px] uppercase text-zinc-600">{node.kind}</span>
        {node.href ? (
          <Link href={node.href} className="text-sm font-medium text-violet-300 hover:text-violet-200">
            {node.labelKo}
          </Link>
        ) : (
          <span className="text-sm font-medium text-zinc-200">{node.labelKo}</span>
        )}
        <span className="text-[10px] text-zinc-600">{node.audience}</span>
        {node.note ? <span className="text-xs text-zinc-500">— {node.note}</span> : null}
      </div>
      {node.children?.length ? (
        <ul className="mt-1 border-l border-white/10 pl-2">
          {node.children.map((child) => (
            <IaTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function WireframePreview({
  screen,
}: {
  screen: (typeof hubWireframes)[number];
}) {
  const spanClass = (span: string) => {
    if (span === "half") return "sm:col-span-1";
    if (span === "third") return "sm:col-span-1 lg:col-span-1";
    if (span === "quarter") return "sm:col-span-1 lg:col-span-1";
    return "sm:col-span-2 lg:col-span-4";
  };
  const variantHeight = (v: string) => {
    if (v === "hero") return "h-24";
    if (v === "nav") return "h-10";
    if (v === "table") return "h-28";
    if (v === "map") return "h-32";
    return "h-16";
  };

  return (
    <div className="hub-glass rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-zinc-100">{screen.titleKo}</h4>
        <Link href={screen.route} className="text-xs text-violet-300 hover:underline">
          {screen.route} →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {screen.blocks.map((block) => (
          <div
            key={block.id}
            className={`rounded-lg border border-dashed border-white/15 bg-black/20 px-2 py-2 ${spanClass(block.span)} ${variantHeight(block.variant)} flex items-center justify-center text-center`}
          >
            <span className="text-[10px] leading-snug text-zinc-500">{block.labelKo}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DesignHubClient() {
  const [active, setActive] = useState<(typeof designDeliverables)[number]["id"]>("ia");

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <nav className="hub-glass flex shrink-0 flex-row flex-wrap gap-1 rounded-2xl p-2 lg:w-52 lg:flex-col">
        {designDeliverables.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActive(d.id)}
            className={`rounded-xl px-3 py-2 text-left text-sm transition ${
              active === d.id
                ? "bg-violet-600/25 font-medium text-violet-100"
                : "text-zinc-500 hover:bg-white/[0.04]"
            }`}
          >
            <span className="block">{d.labelKo}</span>
            <span className="text-[10px] text-zinc-600">{d.labelEn}</span>
          </button>
        ))}
      </nav>

      <div className="min-w-0 flex-1 space-y-6">
        {active === "ia" ? (
          <section>
            <h2 className="text-lg font-semibold text-zinc-50">IA · Information Architecture</h2>
            <p className="mt-1 text-sm text-zinc-500">메뉴·기능 트리 SSOT — `lib/design/ia.ts`</p>
            <ul className="mt-4 hub-glass rounded-2xl p-4">
              <IaTreeNode node={hubInformationArchitecture} />
            </ul>
          </section>
        ) : null}

        {active === "flow" ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-50">User Flow</h2>
            <p className="text-sm text-zinc-500">`lib/design/user-flows.ts`</p>
            {hubUserFlows.map((flow) => (
              <div key={flow.id} className="hub-glass rounded-2xl p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium text-zinc-100">{flow.titleKo}</h3>
                  {flow.mvp ? (
                    <span className="rounded-md bg-violet-600/25 px-2 py-0.5 text-[10px] text-violet-200">
                      MVP
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {flow.personaKo} · {flow.goalKo}
                </p>
                <ol className="mt-3 space-y-2">
                  {flow.steps.map((step) => (
                    <li key={step.order} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-mono text-xs text-zinc-600">{step.order}</span>
                      <Link href={step.route} className="text-violet-300 hover:underline">
                        {step.labelKo}
                      </Link>
                      {step.actionKo ? (
                        <span className="text-xs text-zinc-500">→ {step.actionKo}</span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        ) : null}

        {active === "wireframe" ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-50">Wireframe</h2>
            <p className="text-sm text-zinc-500">블록 배치 · `lib/design/wireframes.ts`</p>
            {hubWireframes.map((screen) => (
              <WireframePreview key={screen.route} screen={screen} />
            ))}
          </section>
        ) : null}

        {active === "ui" ? (
          <section>
            <h2 className="text-lg font-semibold text-zinc-50">UI Design</h2>
            <p className="mt-1 text-sm text-zinc-500">라이브 Hub 화면이 UI SSOT · 토큰은 Design System 탭</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["/", "/join", "/workspace", "/creator/domain"].map((route) => (
                <Link
                  key={route}
                  href={route}
                  className="hub-glass rounded-2xl p-4 transition hover:border-violet-500/30"
                >
                  <p className="font-mono text-sm text-violet-300">{route}</p>
                  <p className="mt-1 text-xs text-zinc-500">프로토타입 화면 열기</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {active === "ux" ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-50">UX Design</h2>
            <ul className="space-y-3">
              {hubUxPrinciples.map((p) => (
                <li key={p.id} className="hub-glass rounded-2xl p-4">
                  <h3 className="font-medium text-zinc-100">{p.titleKo}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{p.bodyKo}</p>
                </li>
              ))}
            </ul>
            <div className="hub-glass rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-zinc-200">MVP Journey</h3>
              <ul className="mt-3 space-y-2">
                {hubMvpJourney.map((j) => (
                  <li key={j.stageKo} className="flex flex-wrap gap-2 text-sm">
                    <span className="text-zinc-300">{j.stageKo}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">{j.userFeelingKo}</span>
                    <Link href={j.screenRoute} className="text-violet-300 hover:underline">
                      {j.screenRoute}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {active === "prototype" ? (
          <section>
            <h2 className="text-lg font-semibold text-zinc-50">Prototype</h2>
            <p className="mt-1 text-sm text-zinc-500">클릭 가능 라우트 · `lib/design/prototype.ts`</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-500">
                    <th className="py-2 pr-4">Route</th>
                    <th className="py-2 pr-4">화면</th>
                    <th className="py-2 pr-4">상태</th>
                    <th className="py-2">비고</th>
                  </tr>
                </thead>
                <tbody>
                  {hubPrototypeMap.map((row) => (
                    <tr key={row.route} className="border-b border-white/5">
                      <td className="py-2 pr-4">
                        <Link href={row.route} className="font-mono text-violet-300 hover:underline">
                          {row.route}
                        </Link>
                      </td>
                      <td className="py-2 pr-4 text-zinc-300">{row.labelKo}</td>
                      <td className="py-2 pr-4">
                        <span
                          className={
                            row.status === "live"
                              ? "text-emerald-400"
                              : row.status === "stub"
                                ? "text-amber-400"
                                : "text-zinc-500"
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-2 text-xs text-zinc-500">{row.notesKo ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {active === "ds" ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-50">Design System</h2>
            <p className="text-sm text-zinc-500">`lib/design/tokens.ts` · `components/design/*`</p>
            <div className="hub-glass grid gap-4 rounded-2xl p-4 sm:grid-cols-2">
              {Object.entries(hubDesignTokens.color).map(([key, value]) => (
                <div key={key} className="flex items-center gap-3">
                  <span
                    className="h-10 w-10 shrink-0 rounded-lg border border-white/10"
                    style={{ background: value }}
                  />
                  <div>
                    <p className="font-mono text-xs text-zinc-400">{key}</p>
                    <p className="text-xs text-zinc-600">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="hub-glass rounded-2xl p-4">
              <h3 className="mb-3 text-sm font-semibold text-zinc-200">Components</h3>
              <div className="flex flex-wrap gap-2">
                <HubButton variant="primary">Primary</HubButton>
                <HubButton variant="secondary">Secondary</HubButton>
                <HubButton variant="ghost">Ghost</HubButton>
              </div>
              <div className="mt-4 max-w-md">
                <HubInput placeholder="HubInput · 검색…" />
              </div>
              <p className="mt-3 text-xs text-zinc-600">
                Glass: `.hub-glass` · Hero: `.hub-hero-glow` · Pretendard (`globals.css`)
              </p>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
