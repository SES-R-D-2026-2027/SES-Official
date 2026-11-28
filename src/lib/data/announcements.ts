import { getPublishedAnnouncements } from "./store";
import type { Announcement } from "@/types/content";

export async function getLatestAnnouncements(limit?: number): Promise<Announcement[]> {
  const sorted = [...getPublishedAnnouncements()].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}
