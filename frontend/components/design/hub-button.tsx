import type { HubButtonSize, HubButtonVariant } from "@/lib/design/tokens";

const variantClass: Record<HubButtonVariant, string> = {
  primary: "bg-violet-600 text-white hover:bg-violet-500",
  secondary: "border border-white/15 bg-white/[0.04] text-zinc-200 hover:border-white/25",
  ghost: "text-zinc-400 hover:bg-white/5 hover:text-zinc-200",
};

const sizeClass: Record<HubButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-sm",
};

export function HubButton({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: HubButtonVariant;
  size?: HubButtonSize;
}) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-xl font-medium transition ${variantClass[variant]} ${sizeClass[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
