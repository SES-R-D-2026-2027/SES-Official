import { withBasePath } from "@/lib/paths";

export function mediaUrl(value?: string | null): string | undefined {
  if (!value) return undefined;

  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }

  return withBasePath(value.startsWith("/") ? value : `/${value}`);
}
