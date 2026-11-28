import siteData from "../../content/config/site.json";
import type { TileColor } from "@/types/content";

export interface NavLink { label: string; href: string; }
export interface FooterColumn { title: string; color: TileColor; links: NavLink[]; }
export interface SocialLink { label: string; href: string; icon: "github" | "discord" | "instagram" | "linkedin"; }

interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  version: string;
  theme: "neo" | "dark";
  timeZone: string;
  headerNote: string;
  legacyMediaOrigin: string;
  nav: NavLink[];
  cta: NavLink;
  footer: FooterColumn[];
  socials: SocialLink[];
  contact: { email: string; address: string };
}

const data = siteData as SiteConfig;
export const siteConfig: SiteConfig = {
  ...data,
  url: (process.env.NEXT_PUBLIC_SITE_URL || data.url).replace(/\/+$/, ""),
  legacyMediaOrigin: (process.env.NEXT_PUBLIC_LEGACY_MEDIA_ORIGIN || data.legacyMediaOrigin).replace(/\/+$/, ""),
};
