import { JoinCta } from "@/components/sections/home/JoinCta";
import { DepartmentTeams } from "@/components/sections/team/DepartmentTeams";
import { OfficersGrid } from "@/components/sections/team/OfficersGrid";
import { TeamHero } from "@/components/sections/team/TeamHero";
import { TeamStats } from "@/components/sections/team/TeamStats";
import { getTeamOverview } from "@/lib/data/team";
import { getCurrentTenure } from "@/lib/data/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Team",
  description:
    "Meet the officers, team advisors, leads, co-leads, heads and co-heads who run the Software Engineering Society at FAST-NUCES this term.",
  path: "/team",
});

export default async function TeamPage() {
  const term = getCurrentTenure().label;
  const { officers, officerCount, departments } = await getTeamOverview();
  const teamLeaders = departments.reduce((sum, { members }) => sum + members.filter((member) => ["advisor", "lead", "co-lead", "head", "co-head"].includes(member.role)).length, 0);

  return (
    <>
      <TeamHero
        term={`${term} term`}
        officers={officers}
        officerCount={officerCount}
        departments={departments.map(({ department }) => department)}
      />
      <TeamStats
        items={[
          { value: officerCount, label: "Officers", color: "yellow", note: "All listed role holders" },
          { value: departments.length, label: "Teams", color: "mint" },
          { value: teamLeaders, label: "Team leaders", color: "lilac" },
          { value: 100, suffix: "%", label: "Student-run", color: "coral", note: "always!" },
        ]}
      />
      <OfficersGrid officers={officers} />
      <DepartmentTeams departments={departments} />
      <JoinCta />
    </>
  );
}
