import type { AreaName } from "@/lib/tasks";

export const AREA_MARKS: Record<
  AreaName,
  { label: string; soft: string; solid: string }
> = {
  Health: { label: "Heart", soft: "#E7F0E5", solid: "#557A5C" },
  Family: { label: "People", soft: "#F0E8F7", solid: "#9270B8" },
  Pets: { label: "Paw", soft: "#F3EAF8", solid: "#7A5EA8" },
  Career: { label: "Book", soft: "#EAF1EA", solid: "#6B8F71" },
  Business: { label: "Rocket", soft: "#F3EEE4", solid: "#8A7355" },
  Home: { label: "House", soft: "#F1EBDD", solid: "#7A6A4E" },
  Finances: { label: "Piggy bank", soft: "#EAF3EA", solid: "#557A5C" },
};
