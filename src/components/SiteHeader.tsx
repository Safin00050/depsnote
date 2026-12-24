"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "./AccountMenu";
import { Mark } from "./Mark";
import { PrimusLiveBadge } from "./PrimusLiveBadge";

const LINKS = [
  { href: "/", label: "Look up" },
  { href: "/project", label: "Project" },
  { href: "/verify", label: "Verify" },
  { href: "/how", label: "How a proof works" },
];

export function SiteHeader() {
  const path = usePathname();

  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Depsnote home">
        <Mark />
        <strong>Depsnote</strong>
      </Link>
      <nav className="nav" aria-label="Primary">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
        <PrimusLiveBadge place="nav" />
        <AccountMenu />
      </nav>
    </header>
  );
}
