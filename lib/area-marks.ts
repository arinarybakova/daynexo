import type { AreaName } from "@/lib/tasks";

export const AREA_MARKS: Record<
  AreaName,
  { label: string; soft: string; solid: string }
> = {
  Health: { label: "Heart", soft: "#FDECEF", solid: "#E07A8A" },
  Family: { label: "People", soft: "#FFF1E4", solid: "#E39A5B" },
  Pets: { label: "Paw", soft: "#E7F6EA", solid: "#5EAE6E" },
  Career: { label: "Case", soft: "#F4EBE3", solid: "#B08968" },
  Business: { label: "Chart", soft: "#E8F6EC", solid: "#4F9A62" },
  Home: { label: "House", soft: "#FFF4E8", solid: "#D4A06A" },
  Finances: { label: "Piggy bank", soft: "#FDECEF", solid: "#E39AAA" },
};
