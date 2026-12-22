export const NAV_ITEMS = [
  { href: "/", label: "Today", description: "Daily overview" },
  { href: "/progress", label: "Progress", description: "Statistics and goals" },
  { href: "/planner", label: "Planner", description: "Calendar and history" },
  { href: "/settings", label: "Me", description: "Profile and privacy" },
] as const;

export const SIDE_NAV_ITEMS = [
  { href: "/", label: "Today", description: "Daily overview" },
  { href: "/planner", label: "Planner", description: "Calendar and history" },
  { href: "/progress", label: "Progress", description: "Statistics and goals" },
  { href: "/areas", label: "Areas", description: "Life areas" },
  { href: "/settings", label: "Me", description: "Profile and privacy" },
] as const;

export const LIFE_AREAS = [
  { name: "Health", hint: "Workout, steps, sleep" },
  { name: "Family", hint: "Time together, appointments" },
  { name: "Pets", hint: "Care routines" },
  { name: "Career", hint: "Work and learning" },
  { name: "Business", hint: "Projects and admin" },
  { name: "Home", hint: "Cleaning and organisation" },
  { name: "Finances", hint: "Manual money records later" },
] as const;
