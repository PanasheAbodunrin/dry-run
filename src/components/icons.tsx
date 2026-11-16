// Small, bespoke line-icon set (24px viewBox, 1.8 stroke) — kept inline
// rather than pulling in an icon library, consistent with the rest of
// the design system's restrained, custom feel.

type IconProps = { className?: string };

function base(children: React.ReactNode, { className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "h-4 w-4"}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const IconGrid = (p: IconProps) =>
  base(
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>,
    p
  );

export const IconStar = (p: IconProps) =>
  base(<path d="M12 3l2.6 5.6 6.2.5-4.7 4.1 1.5 6.1L12 16.2 6.4 19.3l1.5-6.1L3.2 9.1l6.2-.5z" />, p);

export const IconClipboard = (p: IconProps) =>
  base(
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <path d="M9 4.5h6a1 1 0 011 1V7H8V5.5a1 1 0 011-1z" />
      <line x1="9" y1="11" x2="15" y2="11" />
      <line x1="9" y1="15" x2="15" y2="15" />
    </>,
    p
  );

export const IconBriefcase = (p: IconProps) =>
  base(
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
      <line x1="3" y1="12" x2="21" y2="12" />
    </>,
    p
  );

export const IconTrendingUp = (p: IconProps) =>
  base(
    <>
      <path d="M3 17l6-6 4 4 7-8" />
      <path d="M15 6h5v5" />
    </>,
    p
  );

export const IconBook = (p: IconProps) =>
  base(
    <>
      <path d="M4 5a2 2 0 012-2h6v16H6a2 2 0 00-2 2z" />
      <path d="M20 5a2 2 0 00-2-2h-6v16h6a2 2 0 012 2z" />
    </>,
    p
  );

export const IconGear = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13a8 8 0 000-2l1.9-1.5-2-3.4-2.2.9a7.9 7.9 0 00-1.7-1l-.3-2.5h-4l-.3 2.5a7.9 7.9 0 00-1.7 1l-2.2-.9-2 3.4L6.6 11a8 8 0 000 2l-1.9 1.5 2 3.4 2.2-.9c.5.4 1.1.75 1.7 1l.3 2.5h4l.3-2.5c.6-.25 1.2-.6 1.7-1l2.2.9 2-3.4z" />
    </>,
    p
  );

export const IconLogIn = (p: IconProps) =>
  base(
    <>
      <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
      <path d="M10 17l5-5-5-5" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </>,
    p
  );

export const IconSearch = (p: IconProps) =>
  base(
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>,
    p
  );

export const IconSun = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </>,
    p
  );

export const IconMoon = (p: IconProps) => base(<path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" />, p);

export const IconArrowUp = (p: IconProps) => base(<path d="M12 19V5M5 12l7-7 7 7" />, p);
export const IconArrowDown = (p: IconProps) => base(<path d="M12 5v14M19 12l-7 7-7-7" />, p);

export const IconX = (p: IconProps) =>
  base(
    <>
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </>,
    p
  );

export const IconAlert = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="13" />
      <line x1="12" y1="16" x2="12" y2="16.01" />
    </>,
    p
  );

export const IconCheckCircle = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.5l2.5 2.5 5-5" />
    </>,
    p
  );

export const IconInfo = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </>,
    p
  );

export const IconBarChart = (p: IconProps) =>
  base(
    <>
      <path d="M3 3v18h18" />
      <rect x="7" y="11" width="2.6" height="7" />
      <rect x="11.7" y="7" width="2.6" height="11" />
      <rect x="16.4" y="13" width="2.6" height="5" />
    </>,
    p
  );

export const IconMail = (p: IconProps) =>
  base(
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>,
    p
  );

export const IconPlug = (p: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </>,
    p
  );
