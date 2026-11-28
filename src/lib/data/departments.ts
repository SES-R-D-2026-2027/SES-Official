import { getTeams } from "./store";
import type { Department } from "@/types/content";

/** Published teams in CMS-controlled display order. */
export async function getDepartments(): Promise<Department[]> {
  return [...getTeams()].sort((a, b) => a.order - b.order);
}
