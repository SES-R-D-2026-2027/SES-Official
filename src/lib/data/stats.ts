import { getSiteStatsData } from "./store";
import type { SiteStats } from "@/types/content";

export async function getSiteStats(): Promise<SiteStats> {
  return getSiteStatsData();
}
