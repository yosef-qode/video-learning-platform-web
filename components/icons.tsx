type IconProps = { className?: string };

const base = {
  viewBox: "0 0 20 20",
  width: 16,
  height: 16,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function LockIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4.2" y="8.8" width="11.6" height="7.6" rx="1.4" />
      <path d="M7 8.8V6.4a3 3 0 0 1 6 0v2.4" />
    </svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6.5 4.8v10.4l8.5-5.2z" />
    </svg>
  );
}

export function FileIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5.4 3.4h6l3.2 3.2v10H5.4z" />
      <path d="M11.2 3.6v3.4h3.3" />
    </svg>
  );
}

export function ExamIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4.4" y="3.6" width="11.2" height="12.8" rx="1.2" />
      <path d="M7.4 8h5.2M7.4 11h3.4M7.4 13.8h2" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4.4 10.6l3.4 3.2 7.8-8" />
    </svg>
  );
}

export function ArrowIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M11.6 4.8L6.4 10l5.2 5.2" />
    </svg>
  );
}

export function ChevronIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 8l4 4 4-4" />
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.6 6.4h12.8M3.6 10h12.8M3.6 13.6h12.8" />
    </svg>
  );
}
