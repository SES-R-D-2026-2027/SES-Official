import homeData from "../../content/config/home.json";
import type { Media, TileColor } from "@/types/content";

export interface LabPhoto {
  image?: Media;
  caption: string;
}

export interface HomeCopy {
  hero: {
    tag: string; titleLead: string; titleHighlight: string; titleRest: string; intro: string;
    joinLabel: string; seeLabel: string; seeHref: string; note: string; mapSticker: string;
    estSticker: string; vibeNote: string; floats: { title: string; note: string; color: TileColor }[];
  };
  labLife: { tag: string; title: string; body: string; note: string; activities: string[]; photos: LabPhoto[] };
  events: { tag: string; note: string; title: string; description: string; suggest: { title: string; body: string; href: string } };
  projects: { tags: string[]; title: string; description: string };
  team: { tag: string; title: string; description: string; joinLabel: string };
  tech: { tag: string; title: string; description: string; note: string; items: { name: string; blurb: string }[] };
  announcements: { tag: string; title: string; description: string };
  marquee: string[];
  join: { sticker: string; tag: string; title: string; body: string; joinLabel: string; discordLabel: string; note: string };
}

export const homeCopy = homeData as HomeCopy;
