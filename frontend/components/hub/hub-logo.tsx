export function HubLogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 shadow-[0_0_24px_rgba(124,58,237,0.35)] ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-white" fill="none">
        <path
          d="M12 3c4 0 7 2.5 7 6.5S16 16 12 16 5 13.5 5 9.5 8 3 12 3Z"
          fill="currentColor"
          opacity="0.9"
        />
        <path
          d="M8 14.5c1.2 2.2 2.6 3.5 4 3.5s2.8-1.3 4-3.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
