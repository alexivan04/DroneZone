import type { ReactNode } from 'react';

const ICONS = {
  logout: <path d="M14 4H6v16h8M10 12h11m-4-4 4 4-4 4" />,
  polygon: <path d="m12 3 9 7-3.5 10h-11L3 10z" />,
  rectangle: <path d="M4 6h16v12H4z" />,
  edit: <path d="m4 20 1-5L16 4l4 4L9 19zM14 6l4 4" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5" />,
  layers: <path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" />,
  eye: <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />,
  plus: <path d="M12 8v8m-4-4h8m5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />,
  info: <path d="M12 11v5m0-8.5v.5m9 4a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />,
  search: <path d="m21 21-5-5m2-6a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />,
  allowed: <path d="m8 12 3 3 5-6m5 3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />,
  approval: <path d="M12 11v5m0-8.5v.5m9 4a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />,
  prohibited: <path d="M12 9v5m0 3v.5M12 3 2 20h20z" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export default function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

export function Logo() {
  return (
    <svg width="50" height="30" viewBox="0 0 50 30" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M2 5h16M32 5h16M10 5v6M40 5v6M10 10l9 2M40 10l-9 2M18 19l-5 8M32 19l5 8" />
      <rect x="17" y="9" width="16" height="10" rx="4" fill="currentColor" />
      <circle cx="25" cy="23" r="3" fill="currentColor" />
    </svg>
  );
}
