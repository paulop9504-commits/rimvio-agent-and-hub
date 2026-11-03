import { HubShell } from "@/components/hub/hub-shell";

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubShell>
      <div className="mx-auto w-full max-w-[1400px]">{children}</div>
    </HubShell>
  );
}
