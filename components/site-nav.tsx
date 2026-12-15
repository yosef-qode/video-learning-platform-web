"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteNav({
  links,
  label,
  className = "",
  onNavigate,
}: {
  links: { href: string; label: string }[];
  label: string;
  className?: string;
  onNavigate?: string;
}) {
  const pathname = usePathname() ?? "/";

  return (
    <nav aria-label={label} className={className}>
      <ul className={`flex items-center gap-6 ${onNavigate ?? ""}`}>
        {links.map((link) => {
          const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-[15px] ${
                  active
                    ? "font-semibold text-ink underline decoration-gold decoration-2 underline-offset-8"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
