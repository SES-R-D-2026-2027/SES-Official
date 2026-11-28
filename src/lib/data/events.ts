import { getPublishedEvents } from "./store";
import type { Event } from "@/types/content";

const byStartAsc = (a: Event, b: Event) => Date.parse(a.startsAt) - Date.parse(b.startsAt);

function getAllEvents(): Event[] {
  return getPublishedEvents();
}

export async function getUpcomingEvents(limit?: number): Promise<Event[]> {
  const now = Date.now();
  const upcoming = getAllEvents()
    .filter((event) => Date.parse(event.endsAt ?? event.startsAt) >= now)
    .sort(byStartAsc);
  return limit ? upcoming.slice(0, limit) : upcoming;
}

export async function getPastEvents(limit?: number): Promise<Event[]> {
  const now = Date.now();
  const past = getAllEvents()
    .filter((event) => Date.parse(event.endsAt ?? event.startsAt) < now)
    .sort((a, b) => byStartAsc(b, a));
  return limit ? past.slice(0, limit) : past;
}
