const NODES = [
  { label: "Tool", emoji: "⌘" },
  { label: "Domain", emoji: "◎" },
  { label: "Capability", emoji: "◈" },
  { label: "Instruction", emoji: "▤" },
  { label: "Runtime", emoji: "◉" },
  { label: "Harness", emoji: "⬡" },
] as const;

export function HubEcosystemOrbit() {
  return (
    <div className="relative hidden h-[220px] w-full max-w-[320px] shrink-0 lg:block" aria-hidden>
      <div className="absolute inset-0 rounded-2xl border border-white/10 bg-violet-500/5" />
      <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-2xl" />
      <ul className="relative grid h-full grid-cols-2 gap-3 p-5">
        {NODES.map((node, index) => (
          <li
            key={node.label}
            className="hub-glass flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-center shadow-sm"
            style={{ transform: index % 2 === 0 ? "translateY(-4px)" : "translateY(4px)" }}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600/25 text-sm text-violet-200">
              {node.emoji}
            </span>
            <span className="text-[11px] font-medium text-zinc-300">{node.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
