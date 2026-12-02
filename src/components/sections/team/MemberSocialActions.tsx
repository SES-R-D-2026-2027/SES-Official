import { Globe, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { GitHubMark, LinkedInMark } from "@/components/ui/BrandMarks";
import type { TeamMember } from "@/types/content";

function normalize(value?: string) {
  if (!value?.trim()) return undefined;
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function findLink(member: TeamMember, label: string) {
  const value = member.links?.find((item) => item.label.trim().toLowerCase() === label.toLowerCase())?.url;
  if (label === "LinkedIn") return normalize(value ?? member.socials?.linkedin);
  if (label === "GitHub") return normalize(value ?? member.socials?.github);
  if (label === "Website") {
    const portfolio = member.links?.find((item) => item.label.trim().toLowerCase() === "portfolio")?.url;
    return normalize(value ?? member.socials?.website ?? portfolio);
  }
  return normalize(value);
}

function Action({
  label,
  href,
  children,
}: {
  label: string;
  href?: string;
  children: ReactNode;
}) {
  const className = "inline-flex size-10 shrink-0 items-center justify-center rounded-brutal border-brutal bg-surface text-ink shadow-brut-sm transition-transform hover:-translate-y-0.5 focus-ring disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none";
  if (!href) {
    return (
      <button type="button" disabled aria-label={`${label} not provided`} title={`${label} not provided`} className={className}>
        {children}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={`${label} profile`} title={label} className={className}>
      {children}
    </a>
  );
}

/** Consistent, always-visible contact controls; missing destinations render disabled. */
export function MemberSocialActions({ member, className = "" }: { member: TeamMember; className?: string }) {
  return (
    <div className={`flex w-full flex-wrap items-center justify-center gap-2 ${className}`}>
      <Action label="Email" href={member.email ? `mailto:${member.email}` : undefined}>
        <Mail aria-hidden="true" className="size-4" />
      </Action>
      <Action label="LinkedIn" href={findLink(member, "LinkedIn")}>
        <LinkedInMark aria-hidden="true" className="size-4" />
      </Action>
      <Action label="GitHub" href={findLink(member, "GitHub")}>
        <GitHubMark aria-hidden="true" className="size-4" />
      </Action>
      <Action label="Website" href={findLink(member, "Website")}>
        <Globe aria-hidden="true" className="size-4" />
      </Action>
    </div>
  );
}
