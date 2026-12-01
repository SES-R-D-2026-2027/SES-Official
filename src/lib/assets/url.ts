import { withBasePath } from "@/lib/paths";

/**
 * Resolve a public-folder asset path for local development and GitHub Pages.
 * Content-managed images live under public/images and are referenced as /images/....
 * Imported component assets can instead live beside the component under src/.
 */
export function publicAssetUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  const path = value.startsWith("/") ? value : `/${value}`;
  return withBasePath(path);
}
