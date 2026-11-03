import Link from "next/link";

export type HubStat = {
  label: string;
  value: number;
  href?: string;
};

export function HubStatRow({ stats }: { stats: HubStat[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const inner = (
          <>
            <p className="text-xs text-zinc-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-zinc-100">
              {stat.value}
            </p>
          </>
        );
        const className =
          "rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 shadow-sm transition hover:border-zinc-700";
        if (stat.href) {
          return (
            <Link key={stat.label} href={stat.href} className={className}>
              {inner}
            </Link>
          );
        }
        return (
          <div key={stat.label} className={className}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}
