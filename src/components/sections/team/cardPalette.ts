import type { TileColor } from "@/types/content";

/** A deliberate four-card rhythm, repeated throughout team directories. */
export const teamCardPalette: readonly TileColor[] = ["lilac", "mint", "sky", "yellow"];

export function teamCardColor(index: number): TileColor {
  return teamCardPalette[((index % teamCardPalette.length) + teamCardPalette.length) % teamCardPalette.length];
}

const teamCardColorClasses: Record<TileColor, string> = {
  lilac: "bg-tile-lilac",
  mint: "bg-tile-mint",
  sky: "bg-tile-sky",
  yellow: "bg-tile-yellow",
  coral: "bg-tile-coral",
  blue: "bg-tile-blue",
  paper: "bg-paper",
};

/** Static utility class for places that need a direct background class. */
export function teamCardClass(index: number): string {
  return teamCardColorClasses[teamCardColor(index)];
}
