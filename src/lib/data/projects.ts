import { getPublishedProjects } from "./store";
import type { Project } from "@/types/content";

export async function getProjects(): Promise<Project[]> {
  return getPublishedProjects();
}

export interface ProjectStats {
  repositories: number;
  stars: number;
  contributors: number;
  active: number;
  technologies: string[];
}

export function summarizeProjects(projects: Project[]): ProjectStats {
  return {
    repositories: projects.filter((project) => project.repoUrl).length,
    stars: projects.reduce((sum, project) => sum + (project.stars ?? 0), 0),
    contributors: new Set(projects.flatMap((project) => project.contributorIds)).size,
    active: projects.filter((project) => project.projectStatus !== "idea").length,
    technologies: [...new Set(projects.flatMap((project) => project.technologies))],
  };
}
