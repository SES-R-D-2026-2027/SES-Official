import { FlipCard } from "@/components/motion/FlipCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { executiveCardStyle } from "@/components/sections/team/leadershipStyles";
import { teamCardColor } from "@/components/sections/team/cardPalette";
import { MemberSocialActions } from "@/components/sections/team/MemberSocialActions";
import type { TeamMember } from "@/types/content";

export interface OfficersGridProps {
  officers: TeamMember[];
}

/** Executive cards follow the visual hierarchy: President, VPs, then advisor. */
export function OfficersGrid({ officers }: OfficersGridProps) {
  if (officers.length === 0) return null;
  const orderedOfficers = [...officers].sort(
    (a, b) => executiveCardStyle(a.position).order - executiveCardStyle(b.position).order || a.order - b.order,
  );

  return (
    <Section labelledBy="officers-title">
      <div className="flex flex-col gap-8">
        <SectionHeading
          id="officers-title"
          title="Officers"
          description="They steer the society, connect the departments and speak for SES on and off campus."
          tags={[{ label: "Executive council", color: "coral" }]}
          note="the buck stops here"
        />
        <Stagger as="ul" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {orderedOfficers.map((officer, index) => {
            const style = executiveCardStyle(officer.position);
            const color = teamCardColor(index);
            const front = (
              <Card as="article" color={color} shadow="lg" className={`flex h-full min-h-0 flex-col items-center gap-4 overflow-y-auto p-5 text-center ${style.frame}`}>
                <span className="w-full pr-12 font-mono text-[10px] font-black uppercase tracking-widest">
                  {style.order === 2 ? "Society advisor" : style.label}
                </span>
                <Avatar
                  name={officer.name}
                  src={officer.photo?.url}
                  alt={officer.photo?.alt}
                  imagePosition={officer.photo?.position}
                  loading="eager"
                  fallback="silhouette"
                  color="paper"
                  size="xl"
                />
                <div className="mt-auto flex w-full flex-col items-center gap-2">
                  <h3 className="font-display text-2xl font-bold">{officer.name}</h3>
                  <Tag color="paper" className="whitespace-normal">{officer.position}</Tag>
                  <div className="w-full border-t border-ink/20 pt-3">
                    <MemberSocialActions member={officer} />
                  </div>
                </div>
              </Card>
            );
            const back = (
              <Card as="article" color={color} shadow="lg" className={`h-full min-h-0 overflow-y-auto p-5 pb-16 ${style.frame}`}>
                <div className="pr-12">
                  <p className="font-mono text-[10px] font-black uppercase tracking-widest">{style.order === 2 ? "Society advisor" : style.label}</p>
                  <h3 className="mt-2 font-display text-xl font-black">{officer.name}</h3>
                  <Tag color="paper" className="mt-2 whitespace-normal">{officer.position}</Tag>
                </div>
                <p className="mt-5 text-sm leading-relaxed">
                  {officer.bio?.trim() || officer.funFact?.trim() || "Part of the SES executive council, supporting the society and its teams."}
                </p>
                {officer.email && <p className="mt-5 border-t border-ink/20 pt-3 text-xs font-semibold">{officer.email}</p>}
              </Card>
            );
            return (
              <StaggerItem as="li" key={officer.id} className="flex min-w-0">
                <FlipCard label={officer.name} front={front} back={back} className="h-[27rem] w-full" />
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
