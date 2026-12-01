import type { TileColor } from "@/types/content";

export interface ExecutiveCardStyle {
  color: TileColor;
  frame: string;
  label: string;
  order: number;
}

export function executiveCardStyle(position: string): ExecutiveCardStyle {
  const value = position.trim().toLowerCase();
  if (value.includes("president") && !value.includes("vice")) {
    return {
      color: "lilac",
      frame: "border-[3px] shadow-brut-xl ring-2 ring-tile-lilac/50",
      label: "Society President",
      order: 0,
    };
  }
  if (value.includes("vice president") && value.includes("internal")) {
    return {
      color: "mint",
      frame: "border-[3px] shadow-brutal-lg ring-1 ring-tile-mint/50",
      label: "Vice President · Internal",
      order: 1,
    };
  }
  if (value.includes("vice president")) {
    return {
      color: "sky",
      frame: "border-[3px] shadow-brutal-lg",
      label: "Vice President · External",
      order: 1,
    };
  }
  if (value.includes("advisor")) {
    return {
      color: "coral",
      frame: "border-[3px] border-dashed shadow-brutal-lg ring-2 ring-tile-coral/50",
      label: "Society Advisor",
      order: 2,
    };
  }
  return { color: "paper", frame: "border-2 shadow-brutal", label: position, order: 3 };
}
