import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teamCardClass, teamCardColor } from "@/components/sections/team/cardPalette";
import type { DepartmentWithTeam } from "@/lib/data/team";
import type { TeamMember } from "@/types/content";

export interface DepartmentTeamsProps {
  departments: DepartmentWithTeam[];
}

const leadershipPriority: Record<string, number> = { lead: 0, "co-lead": 1, head: 2, "co-head": 3 };

function previewMembers(members: TeamMember[]) {
  const leaders = members
    .filter((member) => member.role in leadershipPriority)
    .sort((a, b) => leadershipPriority[a.role] - leadershipPriority[b.role] || a.order - b.order);
  const leaderIds = new Set(leaders.map((member) => member.id));
  const remaining = members
    .filter((member) => !leaderIds.has(member.id) && member.role !== "advisor")
    .sort((a, b) => a.order - b.order);
  const advisors = members.filter((member) => member.role === "advisor").sort((a, b) => a.order - b.order);
  return [...leaders, ...remaining, ...advisors].slice(0, 4);
}

export function DepartmentTeams({ departments }: DepartmentTeamsProps) {
  if (departments.length === 0) return null;
  return (
    <Section labelledBy="departments-title" background="surface" divider>
      <div className="flex flex-col gap-8">
        <SectionHeading
          id="departments-title"
          title="Teams"
          description="Browse all twelve teams, meet their advisors, leads, co-leads, heads and co-heads, and open each team’s dedicated page."
          tags={[{ label: `${departments.length} teams`, color: "mint" }]}
          note="we don't bite!"
        />
        <Stagger as="ul" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map(({ department, members }, departmentIndex) => {
            const preview = previewMembers(members);
            return (
              <StaggerItem as="li" key={department.id} className="flex min-w-0">
                <Link href={`/departments/${department.slug}`} aria-labelledby={`${department.slug}-title`} className="group flex w-full rounded-brutal focus-ring">
                  <Card
                    as="article"
                    id={department.slug}
                    color={teamCardColor(departmentIndex)}
                    className="flex h-[31rem] w-full flex-col gap-4 transition-transform group-hover:-translate-y-1 group-focus-visible:-translate-y-1"
                  >
                    <div className="min-h-[5.25rem]">
                      <h3 id={`${department.slug}-title`} className="line-clamp-2 font-display text-xl font-bold">{department.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm">{department.shortDescription}</p>
                    </div>
                    <ul className="grid gap-2">
                      {preview.map((member, index) => (
                        <li key={member.id} className={`flex min-h-[4.4rem] items-center gap-3 rounded-brutal border-2 border-ink p-2.5 ${teamCardClass(index)}`}>
                          <Avatar
                            name={member.name}
                            src={member.photo?.url}
                            alt={member.photo?.alt}
                            imagePosition={member.photo?.position}
                            loading={index < 2 ? "eager" : "lazy"}
                            fallback="silhouette"
                            color={department.color}
                            size="md"
                          />
                          <div className="flex min-w-0 flex-col">
                            <span className="line-clamp-1 font-display text-base font-bold leading-tight">{member.name}</span>
                            <span className="line-clamp-1 font-mono text-[10px] uppercase tracking-widest text-muted">{member.position}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-2 pt-1 text-sm font-bold">
                      Explore team <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Card>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
