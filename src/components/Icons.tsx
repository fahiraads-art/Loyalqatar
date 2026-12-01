import React from "react";

export type IconName =
  | "food"
  | "grocery"
  | "pharmacy"
  | "flowers"
  | "electronics"
  | "gifts"
  | "pets"
  | "all"
  | "tag"
  | "card"
  | "pin"
  | "star"
  | "search"
  | "alert"
  | "lock"
  | "truck"
  | "wifiOff";

interface SvgIconProps {
  name: string;
  size?: number;
  className?: string;
}

export function SvgIcon({ name, size = 22, className }: SvgIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {renderIconPaths(name)}
    </svg>
  );
}

export function renderIconPaths(name: string): React.ReactNode {
  switch (name) {
    case "food":
      return (
        <>
          <path d="M7 3v7a2 2 0 0 0 2 2v9" />
          <path d="M11 3v7" />
          <path d="M5 3v7" />
          <path d="M17 3c-2 2-2 7 0 9v9" />
        </>
      );
    case "grocery":
      return (
        <>
          <path d="M4 9h16l-2 11H6L4 9z" />
          <path d="M9 9l3-5 3 5" />
        </>
      );
    case "pharmacy":
      return <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" />;
    case "flowers":
      return (
        <>
          <circle cx="12" cy="9" r="3" />
          <path d="M12 12v9" />
          <path d="M12 17c-3 0-5-2-5-4" />
          <path d="M12 15c3 0 5-2 5-4" />
          <path d="M9 6c-2-2-1-4 0-4M15 6c2-2 1-4 0-4" />
        </>
      );
    case "electronics":
      return (
        <>
          <rect x="4" y="5" width="16" height="11" rx="1" />
          <path d="M9 20h6M12 16v4" />
        </>
      );
    case "gifts":
      return (
        <>
          <rect x="4" y="10" width="16" height="10" />
          <rect x="3" y="7" width="18" height="3" />
          <path d="M12 7v13" />
          <path d="M12 7c-3 0-4-4-1-4 2 0 1 4 1 4zM12 7c3 0 4-4 1-4-2 0-1 4-1 4z" />
        </>
      );
    case "pets":
      return (
        <>
          <circle cx="6" cy="11" r="1.6" />
          <circle cx="10" cy="7" r="1.6" />
          <circle cx="14" cy="7" r="1.6" />
          <circle cx="18" cy="11" r="1.6" />
          <path d="M12 14c-3 0-5 2-4 4 1 1.5 3 .5 4 .5s3 1 4-.5c1-2-1-4-4-4z" />
        </>
      );
    case "all":
      return (
        <>
          <rect x="4" y="4" width="7" height="7" rx="1" />
          <rect x="13" y="4" width="7" height="7" rx="1" />
          <rect x="4" y="13" width="7" height="7" rx="1" />
          <rect x="13" y="13" width="7" height="7" rx="1" />
        </>
      );
    case "tag":
      return (
        <>
          <path d="M3 12l9-9h8v8l-9 9z" />
          <circle cx="16" cy="8" r="1.4" />
        </>
      );
    case "card":
      return (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M3 10h18" />
        </>
      );
    case "pin":
      return (
        <>
          <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      );
    case "star":
      return (
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
      );
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </>
      );
    case "alert":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5" />
          <circle cx="12" cy="16" r="0.6" fill="currentColor" />
        </>
      );
    case "lock":
      return (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      );
    case "truck":
      return (
        <>
          <rect x="2" y="6" width="13" height="10" rx="1" />
          <path d="M15 9h4l3 3v4h-7V9z" />
          <circle cx="6.5" cy="18" r="2" />
          <circle cx="18.5" cy="18" r="2" />
        </>
      );
    case "wifiOff":
      return (
        <>
          <path d="M2 2l20 20" />
          <path d="M8.5 16.5a5 5 0 0 1 7 0" />
          <path d="M5 13a10 10 0 0 1 5.2-2.7" />
          <path d="M19 13a10 10 0 0 0-2.5-1.8" />
          <circle cx="12" cy="19.5" r="0.8" fill="currentColor" />
        </>
      );
    default:
      return <circle cx="12" cy="12" r="8" />;
  }
}
