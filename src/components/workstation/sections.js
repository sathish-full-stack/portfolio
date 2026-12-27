import {
  Home,
  Code2,
  Briefcase,
  Folders,
  Award,
  Send,
} from "lucide-react";

export const WORKSTATION_SECTIONS = [
  {
    id: "hero",
    keyNum: "H",
    label: "Home",
    route: "~/home",
    subtitle: "Overview & Bio",
    icon: Home,
    color: "#7c6eff",
    hex: 0x7c6eff,
  },
  {
    id: "skills",
    keyNum: "S",
    label: "Skills",
    route: "~/skills",
    subtitle: "Tech Stack",
    icon: Code2,
    color: "#22d3ee",
    hex: 0x22d3ee,
  },
  {
    id: "experience",
    keyNum: "E",
    label: "Experience",
    route: "~/experience",
    subtitle: "Career Path",
    icon: Briefcase,
    color: "#34d399",
    hex: 0x34d399,
  },
  {
    id: "projects",
    keyNum: "P",
    label: "Projects",
    route: "~/projects",
    subtitle: "Featured Work",
    icon: Folders,
    color: "#e879f9",
    hex: 0xe879f9,
  },
  {
    id: "expertise",
    keyNum: "X",
    label: "Expertise",
    route: "~/expertise",
    subtitle: "Core Strengths",
    icon: Award,
    color: "#f59e0b",
    hex: 0xf59e0b,
  },
  {
    id: "contact",
    keyNum: "C",
    label: "Contact",
    route: "~/contact",
    subtitle: "Get In Touch",
    icon: Send,
    color: "#38bdf8",
    hex: 0x38bdf8,
  },
];

export function getSectionMeta(id) {
  return (
    WORKSTATION_SECTIONS.find((s) => s.id === id) || WORKSTATION_SECTIONS[0]
  );
}
