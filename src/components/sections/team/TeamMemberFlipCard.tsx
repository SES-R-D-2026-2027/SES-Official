"use client";

import { UserRound } from "lucide-react";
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
  const about = member.bio?.trim();
  const fact = member.funFact?.trim();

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
    <Card as="article" color={color} shadow="lg" className={`flex h-full min-h-0 flex-col overflow-hidden p-5 ${presentation.frame}`}>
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
      <div className="mt-auto w-full border-t border-ink/25 pt-3">
        <p className="mb-2 text-center font-mono text-[10px] font-black uppercase tracking-widest">Quick links</p>
        <MemberSocialActions member={member} />
      </div>
    </Card>
  );

  return <FlipCard label={member.name} front={front} back={back} className="h-[29rem] w-full" />;
}

export default TeamMemberFlipCard;
