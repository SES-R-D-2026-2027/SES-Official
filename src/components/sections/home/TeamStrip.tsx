import { FlipCard } from "@/components/motion/FlipCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { HandNote } from "@/components/ui/HandNote";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { executiveCardStyle } from "@/components/sections/team/leadershipStyles";
import { MemberSocialActions } from "@/components/sections/team/MemberSocialActions";
import { isEnabled } from "@/config/features";
import { siteConfig } from "@/config/site";
import { homeCopy } from "@/content/home";
import type { TeamMember } from "@/types/content";

export interface TeamStripProps {
  members: TeamMember[];
}

const copy = homeCopy.team;

/** Executive teaser: President first, VPs next, advisor last. */
export function TeamStrip({ members }: TeamStripProps) {
  const leads = members
    .filter((member) => member.role === "leadership")
    .sort((a, b) => executiveCardStyle(a.position).order - executiveCardStyle(b.position).order || a.order - b.order)
    .slice(0, 4);
  const flip = isEnabled("flipTeamCards");

  return (
    <Section id="team" labelledBy="team-title" background="surface" divider>
      <div className="flex flex-col gap-8">
        <SectionHeading
          id="team-title"
          title={copy.title}
          description={copy.description}
          tags={[{ label: copy.tag, color: "sky" }]}
          action={
            <Button href="/team" variant="ghost" size="sm" arrow>
              Meet everyone
            </Button>
          }
        />

        <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {leads.map((member) => {
            const style = executiveCardStyle(member.position);
            const front = (
              <Card color={style.color} className={`flex h-full min-h-56 flex-col gap-4 ${style.frame}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-black uppercase tracking-widest">{style.label}</span>
                  <span className="rounded-full border border-ink bg-surface px-2 py-1 font-mono text-[9px] font-bold uppercase">SES</span>
                </div>
                <Avatar
                  name={member.name}
                  src={member.photo?.url}
                  alt={member.photo?.alt}
                  imagePosition={member.photo?.position}
                  color="paper"
                  size="lg"
                />
                <div className="mt-auto flex flex-col gap-2">
                  <h3 className="font-display text-xl font-bold">{member.name}</h3>
                  <p className="text-sm">{member.position}</p>
                  <MemberSocialActions member={member} className="pr-12" />
                </div>
              </Card>
            );
            const back = (
              <Card color={style.color} className={`flex h-full min-h-56 flex-col justify-between gap-4 ${style.frame}`}>
                <div>
                  <p className="font-mono text-[10px] font-black uppercase tracking-widest">{style.label}</p>
                  <p className="mt-2 font-display text-lg font-bold">{member.name}</p>
                </div>
                <p className="text-sm">{member.funFact ?? member.bio ?? member.position}</p>
                <HandNote tone="ink">could be you</HandNote>
              </Card>
            );

            return (
              <StaggerItem key={member.id}>
                <FlipCard label={member.name} front={front} back={back} disabled={!flip} />
              </StaggerItem>
            );
          })}
        </Stagger>

        <div className="flex justify-center">
          <Button href={siteConfig.cta.href} variant="accent" arrow>
            {copy.joinLabel}
          </Button>
        </div>
      </div>
    </Section>
  );
}
