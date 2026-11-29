"use client";

import Link from "next/link";
import { CalendarDays, FolderKanban, Info, LibraryBig, Users, GraduationCap } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const navIcons = {
  "/about": Info,
  "/events": CalendarDays,
  "/projects": FolderKanban,
  "/mentors": GraduationCap,
  "/team": Users,
  "/resources": LibraryBig,
} as const;

const linkClasses =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-brutal-sm px-3 py-1.5 text-sm font-medium text-ink no-underline transition-colors hover:bg-highlight focus-ring aria-[current=page]:bg-highlight aria-[current=page]:border-brutal";

/** Desktop nav links. Server fallback (in Header's Suspense) renders the same list unmarked. */
export function NavList({ pathname }: { pathname?: string | null }) {
  return (
    <ul className="flex items-center gap-1">
      {siteConfig.nav.map((link) => {
        const active =
          pathname === link.href ||
          pathname?.startsWith(`${link.href}/`) ||
          (link.href === "/team" && pathname?.startsWith("/departments/"));
        const Icon = navIcons[link.href as keyof typeof navIcons];
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(linkClasses, link.href === "/research" && "min-h-12 leading-tight")}
            >
              {Icon && <span className="grid size-5 shrink-0 place-items-center"><Icon aria-hidden="true" className="block size-4" strokeWidth={1.8} /></span>}
              {link.href === "/research" ? (
                <span className="flex flex-col items-center text-center text-xs leading-[1.05]">
                  <span>Research &amp;</span>
                  <span>Development</span>
                </span>
              ) : link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Marks the current section with aria-current="page". */
export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}
