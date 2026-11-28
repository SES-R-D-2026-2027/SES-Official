import { siteConfig } from "@/config/site";
import { withBasePath } from "@/lib/paths";

/**
 * Resolve content-managed media paths for both root-domain and GitHub Pages project sites.
 * Existing /media/v1/... files remain on the legacy R2-backed Worker while new CMS uploads
 * are committed into public/images and written as /images/... paths.
 */
export function mediaUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  if (value.startsWith("/media/")) return `${siteConfig.legacyMediaOrigin}${value}`;
  return withBasePath(value.startsWith("/") ? value : `/${value}`);
}
