"use client";

import { Mail, UserRound } from "lucide-react";
import { FlipCard } from "@/components/motion/FlipCard";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { MemberSocialActions } from "@/components/sections/team/MemberSocialActions";
import { teamCardColor } from "@/components/sections/team/cardPalette";
import type { TeamMember } from "@/types/content";

const roleFrames: Record<string, { frame: string; eyebrow: string }> = {
  lead: { frame: "border-[3px] shadow-brut-xl ring-2 ring-tile-lilac/50", eyebrow: "Leadership tier · 01" },
  "co-lead": { frame: "border-[3px] shadow-brutal-lg ring-1 ring-tile-mint/60", eyebrow: "Leadership tier · 02" },
  head: { frame: "border-[3px] shadow-brutal-lg", eyebrow: "Team leadership" },
  "co-head": { frame: "border-2 shadow-brutal-lg", eyebrow: "Team leadership" },
  advisor: { frame: "border-[3px] border-dashed shadow-brutal-lg ring-2 ring-tile-coral/50", eyebrow: "Advisory guidance" },
};

function normalizedUrl(value?: string) {
  if (!value?.trim()) return undefined;
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function memberLink(member: TeamMember, label: string) {
  const fromList = member.links?.find((link) => link.label.trim().toLowerCase() === label.toLowerCase())?.url;
  if (label === "LinkedIn") return normalizedUrl(fromList ?? member.socials?.linkedin);
  if (label === "GitHub") return normalizedUrl(fromList ?? member.socials?.github);
  if (label === "Website") return normalizedUrl(fromList ?? member.socials?.website);
  return normalizedUrl(fromList);
}

export function TeamMemberFlipCard({
  member,
  index = 0,
  loading = "lazy",
}: {
  member: TeamMember;
  index?: number;
  loading?: "eager" | "lazy";
}) {
  const presentation = roleFrames[member.role] ?? { frame: "border-2 shadow-brut-sm", eyebrow: "SES member profile" };
  const color = teamCardColor(index);
  const linkedin = memberLink(member, "LinkedIn");
  const github = memberLink(member, "GitHub");
  const website = memberLink(member, "Website") ?? memberLink(member, "Portfolio");
  const email = member.email ? `mailto:${member.email}` : undefined;
  const about = member.bio?.trim();
  const fact = member.funFact?.trim();
  const publicLinks = [
    linkedin ? { label: "LinkedIn", href: linkedin } : null,
    github ? { label: "GitHub", href: github } : null,
    website ? { label: "Website", href: website } : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item));

  const front = (
    <Card as="article" color={color} shadow="lg" className={`flex h-full min-h-0 flex-col gap-4 overflow-hidden p-5 ${presentation.frame}`}>
      <div className="flex min-h-8 items-center justify-between gap-3 pr-12">
        {member.role === "advisor" ? (
          <span className="font-hand text-2xl font-bold leading-none">Advisor</span>
        ) : (
          <span className="font-mono text-[10px] font-black uppercase tracking-widest">{presentation.eyebrow}</span>
        )}
        <Tag color="paper" className="max-w-[55%] whitespace-normal text-center">{member.position}</Tag>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:text-left">
        <Avatar
          name={member.name}
          src={member.photo?.url}
          alt={member.photo?.alt}
          imagePosition={member.photo?.position}
          loading={loading}
          fallback="silhouette"
          color="paper"
          size="xl"
          className="shrink-0 border-2 border-ink shadow-brut-sm"
        />
        <div className="min-w-0">
          <h3 className="font-display text-xl font-black leading-tight tracking-tight">{member.name}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink/65">{member.departmentId ? "Current team member" : "SES member"}</p>
        </div>
      </div>
      {about ? (
        <p className="line-clamp-4 text-sm leading-relaxed">{about}</p>
      ) : fact ? (
        <blockquote className="line-clamp-3 rounded-brutal border-brutal bg-surface/75 p-3 text-sm italic">“{fact}”</blockquote>
      ) : null}
      <div className="mt-auto w-full border-t border-ink/20 pt-3">
        <MemberSocialActions member={member} />
      </div>
    </Card>
  );

  const back = (
    <Card as="article" color={color} shadow="lg" className={`h-full min-h-0 overflow-y-auto p-5 pb-16 ${presentation.frame}`}>
      <div className="flex items-center gap-2 border-b border-ink/25 pb-3 pr-12">
        <UserRound aria-hidden="true" className="size-5 shrink-0" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-black uppercase tracking-widest">Member profile</p>
          <h3 className="truncate font-display text-lg font-black">{member.name}</h3>
        </div>
      </div>
      {about ? <p className="mt-4 text-sm leading-relaxed">{about}</p> : member.role === "advisor" ? (
        <div className="mt-4 rounded-brutal border-brutal bg-surface/85 p-4">
          <p className="font-hand text-2xl font-bold">An advisor&apos;s perspective</p>
          <p className="mt-1 text-sm leading-relaxed">Provides guidance and continuity to this team.</p>
        </div>
      ) : <p className="mt-4 text-sm leading-relaxed text-ink/70">Public profile details will appear here when provided.</p>}
      {fact && <blockquote className="mt-4 rounded-brutal border-brutal bg-surface/80 p-3 text-sm italic">“{fact}”</blockquote>}
      {email && <a href={email} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"><Mail aria-hidden="true" className="size-4" />{member.email}</a>}
      <div className="mt-4 border-t border-ink/25 pt-3">
        <p className="mb-2 text-center font-mono text-[10px] font-black uppercase tracking-widest">Public links</p>
        {publicLinks.length ? (
          <div className="flex flex-wrap justify-center gap-2">
            {publicLinks.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="rounded-brutal border-brutal bg-surface px-3 py-2 text-xs font-bold shadow-brut-sm hover:-translate-y-0.5 focus-ring">{link.label}</a>)}
          </div>
        ) : <p className="text-center text-xs text-ink/70">No additional public links provided.</p>}
      </div>
    </Card>
  );

  return <FlipCard label={member.name} front={front} back={back} className="h-[29rem] w-full" />;
}

export default TeamMemberFlipCard;
