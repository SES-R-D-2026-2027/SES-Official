import { FlipCard } from "@/components/motion/FlipCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { executiveCardStyle } from "@/components/sections/team/leadershipStyles";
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
          {orderedOfficers.map((officer) => {
            const style = executiveCardStyle(officer.position);
            const front = (
              <Card
                as="article"
                color={style.color}
                shadow="lg"
                className={`flex h-full min-h-[18rem] flex-col items-center gap-4 p-5 text-center ${style.frame}`}
              >
                {style.order === 2 ? (
                  <span className="font-hand text-3xl font-bold leading-none">Advisor</span>
                ) : (
                  <span className="font-mono text-[10px] font-black uppercase tracking-widest">{style.label}</span>
                )}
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
                <div className="mt-auto flex flex-col items-center gap-2">
                  <h3 className="font-display text-2xl font-bold">{officer.name}</h3>
                  <Tag color="paper" className="whitespace-normal">{officer.position}</Tag>
                  <MemberSocialActions member={officer} className="mt-1 justify-center pr-12" />
                </div>
              </Card>
            );
            const back = (
              <Card
                as="article"
                color={style.color}
                shadow="lg"
                className={`flex h-full min-h-[18rem] flex-col justify-between gap-4 p-5 ${style.frame}`}
              >
                <div>
                  {style.order === 2 ? (
                    <p className="font-hand text-3xl font-bold leading-none">Advisor</p>
                  ) : (
                    <p className="font-mono text-[10px] font-black uppercase tracking-widest">{style.label}</p>
                  )}
                  <h3 className="mt-2 font-display text-xl font-black">{officer.name}</h3>
                  <Tag color="paper" className="mt-2">{officer.position}</Tag>
                </div>
                <p className="text-sm leading-relaxed">
                  {officer.bio?.trim() || officer.funFact?.trim() || "Part of the SES executive council, supporting the society and its teams."}
                </p>
                {officer.email && <p className="border-t border-ink/20 pt-3 text-xs font-semibold">{officer.email}</p>}
              </Card>
            );
            return (
              <StaggerItem as="li" key={officer.id} className="flex min-w-0">
                <FlipCard label={officer.name} front={front} back={back} className="h-full w-full" />
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
