const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export const SearchIcon = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const PlusIcon = (p) => (<svg {...base} strokeWidth={2.4} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const HomeIcon = (p) => (<svg {...base} {...p}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></svg>);
export const UserIcon = (p) => (<svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>);
export const HeartIcon = ({ filled, ...p }) => (<svg {...base} {...p}><path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z" fill={filled ? "currentColor" : "none"} /></svg>);
export const PhoneIcon = (p) => (<svg {...base} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>);
export const ShareIcon = (p) => (<svg {...base} {...p}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>);
export const FlagIcon = (p) => (<svg {...base} {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>);
export const ChatIcon = (p) => (<svg {...base} {...p}><path d="M4 5h16v11H9l-5 4Z" /></svg>);
export const FilterIcon = (p) => (<svg {...base} {...p}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const WhatsAppIcon = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);
export const MarketStall = (p) => (
  <svg width="96" height="80" viewBox="0 0 96 80" aria-hidden="true" {...p}>
    <path d="M8 24 16 8h64l8 16Z" fill="#E57B1E" />
    <path d="M8 24h16v4a8 8 0 0 1-16 0Zm16 0h16v4a8 8 0 0 1-16 0Zm16 0h16v4a8 8 0 0 1-16 0Zm16 0h16v4a8 8 0 0 1-16 0Zm16 0h16v4a8 8 0 0 1-16 0Z" fill="#FFFFFF" />
    <rect x="14" y="36" width="4" height="40" fill="#FFFFFF" opacity=".8" />
    <rect x="78" y="36" width="4" height="40" fill="#FFFFFF" opacity=".8" />
    <rect x="10" y="56" width="76" height="8" rx="2" fill="#FFFFFF" />
    <rect x="24" y="44" width="16" height="12" rx="2" fill="#C8262F" />
    <rect x="44" y="40" width="12" height="16" rx="2" fill="#1B1B1B" />
    <circle cx="68" cy="50" r="6" fill="#E57B1E" />
  </svg>
);
