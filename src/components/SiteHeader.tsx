"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AccountMenu } from "./AccountMenu";
import { Mark } from "./Mark";

const LINKS = [
  { href: "/", label: "Look up" },
  { href: "/project", label: "Project" },
  { href: "/verify", label: "Verify" },
  { href: "/how", label: "How a proof works" },
];

export function SiteHeader() {
  const path = usePathname();
  const [mode, setMode] = useState("demo");

  useEffect(() => {
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: { mode?: string }) => {
        if (data.mode) setMode(data.mode);
      })
      .catch(() => undefined);
  }, []);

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
        <span className="mode-pill">{mode === "live" ? "Live proofs" : "Demo proofs"}</span>
        <AccountMenu />
      </nav>
    </header>
  );
}
