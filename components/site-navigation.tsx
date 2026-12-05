"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/internships", label: "Internships" },
  { href: "/applications", label: "Applications" },
];

export function SiteNavigation() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-white">
      <nav aria-label="Main navigation" className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-2 px-8 py-4">
        <span className="mr-auto font-bold">Internship Tracker</span>
        {links.map(({ href, label }) => {
          const exact = pathname === href;
          const active = exact || (href !== "/" && pathname.startsWith(href + "/"));

          return (
            <Link
              key={href}
              href={href}
              aria-current={exact ? "page" : active ? "location" : undefined}
              className={"rounded px-3 py-2 text-sm " + (active ? "bg-black text-white" : "hover:bg-gray-100")}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
