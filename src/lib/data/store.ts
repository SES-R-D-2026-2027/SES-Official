import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import membersFile from "../../../content/members/members.json";
import teamsFile from "../../../content/teams/teams.json";
import tenuresFile from "../../../content/tenures/tenures.json";
import eventsFile from "../../../content/events/events.json";
import projectsFile from "../../../content/projects/projects.json";
import announcementsFile from "../../../content/announcements/announcements.json";
import mentorsFile from "../../../content/mentors/mentors.json";
import statsFile from "../../../content/config/stats.json";
import resourcesFile from "../../../content/resources/resources.json";
import initiativesFile from "../../../content/research/initiatives.json";
import publicationsFile from "../../../content/research/publications.json";
import type { Announcement, Department, Event, Project, SiteStats, TeamMember } from "@/types/content";
import type { MainMentor, MinorMentor } from "@/types/mentors";

export interface TenureRecord {
  id: string;
  label: string;
  isCurrent: boolean;
  status: "current" | "upcoming" | "past";
}

export interface TeamAssignment {
  id: string;
  teamId: string;
  memberId: string;
  role: "advisor" | "lead" | "co-lead" | "head" | "co-head" | "member";
  isHead: boolean;
  order: number;
}

const members = membersFile as TeamMember[];
const teams = teamsFile as Omit<Department, "headId" | "memberIds">[];
const tenures = tenuresFile as TenureRecord[];
const assignmentsDirectory = join(process.cwd(), "content/teams/assignments");
const assignmentEntries: Array<[string, TeamAssignment[]]> = readdirSync(assignmentsDirectory, {
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .map((entry): [string, TeamAssignment[]] => {
    const tenureId = entry.name.slice(0, -".json".length);
    const filePath = join(assignmentsDirectory, entry.name);
    const assignments = JSON.parse(readFileSync(filePath, "utf8")) as TeamAssignment[];
    return [tenureId, assignments];
  });
const assignmentsByTenure: Record<string, TeamAssignment[]> = Object.fromEntries(assignmentEntries);
const events = eventsFile as Event[];
const projects = projectsFile as Project[];
const announcements = announcementsFile as Announcement[];
const mentors = mentorsFile as Array<(MainMentor | MinorMentor) & { tier: "main" | "minor"; status?: string }>;
const stats = statsFile as SiteStats;

export function getCurrentTenure(): TenureRecord {
  return tenures.find((tenure) => tenure.isCurrent) ?? tenures[0] ?? {
    id: "unknown",
    label: "Current term",
    isCurrent: true,
    status: "current",
  };
}

export function getCurrentAssignments(): TeamAssignment[] {
  return assignmentsByTenure[getCurrentTenure().id] ?? [];
}

export function getMembers(): TeamMember[] {
  const assignmentByMember = new Map(
    getCurrentAssignments().map((assignment) => [assignment.memberId, assignment]),
  );
  const positionByAssignment = {
    advisor: "Advisor",
    lead: "Lead",
    "co-lead": "Co-Lead",
    head: "Head",
    "co-head": "Co-Head",
    member: "Officer",
  } as const;

  return members
    .filter((member) => member.status === "published")
    .map((member) => {
      const assignment = assignmentByMember.get(member.id);
      if (!assignment || member.role === "leadership" || member.role === "advisor") {
        return { ...member, departmentId: assignment?.teamId };
      }

      return {
        ...member,
        position: assignment.role === "member" ? member.position : positionByAssignment[assignment.role],
        role: assignment.role,
        departmentId: assignment.teamId,
      };
    });
}

/** Team-specific membership preserves students assigned to more than one team. */
export function getMembersByTeamId(teamId: string): TeamMember[] {
  const membersById = new Map(
    members.filter((member) => member.status === "published").map((member) => [member.id, member]),
  );
  const positionByAssignment = {
    advisor: "Advisor",
    lead: "Lead",
    "co-lead": "Co-Lead",
    head: "Head",
    "co-head": "Co-Head",
    member: "Officer",
  } as const;

  return getCurrentAssignments()
    .filter((assignment) => assignment.teamId === teamId)
    .sort((a, b) => a.order - b.order)
    .flatMap((assignment) => {
      const member = membersById.get(assignment.memberId);
      if (!member) return [];
      return [{
        ...member,
        position: assignment.role === "member" ? member.position : positionByAssignment[assignment.role],
        role: assignment.role,
        departmentId: teamId,
        order: assignment.order,
      }];
    });
}

export function getTeams(): Department[] {
  const assignments = getCurrentAssignments();
  return teams
    .filter((team) => team.status === "published")
    .map((team) => {
      const teamAssignments = assignments
        .filter((assignment) => assignment.teamId === team.id)
        .sort((a, b) => a.order - b.order);
      return {
        ...team,
        memberIds: teamAssignments.map((assignment) => assignment.memberId),
        headId: teamAssignments.find((assignment) => assignment.isHead)?.memberId,
      };
    });
}

export function getPublishedEvents(): Event[] {
  return events.filter((event) => event.status === "published");
}

export function getPublishedProjects(): Project[] {
  return projects.filter((project) => project.status === "published");
}

export function getPublishedAnnouncements(): Announcement[] {
  return announcements.filter((announcement) => announcement.status === "published");
}

export function getSiteStatsData(): SiteStats {
  return stats;
}

export function getMentorData(): { main: MainMentor[]; minor: MinorMentor[] } {
  const published = mentors.filter(
    (mentor) => !mentor.status || mentor.status === "published",
  );
  return {
    main: published.filter((mentor) => mentor.tier === "main") as MainMentor[],
    minor: published.filter((mentor) => mentor.tier === "minor") as MinorMentor[],
  };
}

// These collections are ready for future pages without introducing a runtime API.
export function getResourceData() { return resourcesFile; }
export function getResearchInitiativeData() { return initiativesFile; }
export function getPublicationData() { return publicationsFile; }
