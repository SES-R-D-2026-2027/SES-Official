import { getDepartments } from "./departments";
import { getMembers } from "./store";
import type { Department, TeamMember } from "@/types/content";

export async function getTeam(): Promise<TeamMember[]> {
  return [...getMembers()].sort((a, b) => a.order - b.order);
}

export async function getMembersByIds(ids: string[]): Promise<TeamMember[]> {
  const wanted = new Set(ids);
  return (await getTeam()).filter((member) => wanted.has(member.id));
}

export interface DepartmentWithTeam {
  department: Department;
  members: TeamMember[];
}

export async function getTeamOverview(): Promise<{
  officers: TeamMember[];
  officerCount: number;
  departments: DepartmentWithTeam[];
}> {
  const [team, departments] = await Promise.all([getTeam(), getDepartments()]);
  return {
    officerCount: new Set(team.map((member) => member.id)).size,
    officers: team.filter((member) => member.role === "leadership"),
    departments: departments.map((department) => ({
      department,
      members: team
        .filter((member) => member.departmentId === department.id)
        .sort((a, b) => Number(b.id === department.headId) - Number(a.id === department.headId) || a.order - b.order),
    })),
  };
}
