import type { HubCatalogIconKey } from "@/lib/hub/catalog";

const stroke = "currentColor";

export function HubCatalogIcon({ icon }: { icon: HubCatalogIconKey }) {
  const className = "h-[18px] w-[18px] text-violet-200/90";

  switch (icon) {
    case "search":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="11" cy="11" r="6" stroke={stroke} strokeWidth="1.75" />
          <path d="M16 16l4 4" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case "cart":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 6h15l-1.5 7.5H8L6 6Z"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M6 6 5 3H2" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="9" cy="19" r="1.25" fill={stroke} />
          <circle cx="17" cy="19" r="1.25" fill={stroke} />
        </svg>
      );
    case "calendar":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" stroke={stroke} strokeWidth="1.75" />
          <path d="M8 3v4M16 3v4M4 10h16" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case "capability":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "action":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M13 3L4 14h7l-1 7 10-14h-7l0-4Z" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
      );
    case "domain":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="8" stroke={stroke} strokeWidth="1.75" />
          <path d="M4 12h16M12 4a12 12 0 010 16M12 4a12 12 0 000 16" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="5" y="5" width="14" height="14" rx="2" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
  }
}
