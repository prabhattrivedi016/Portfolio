import type { IconType } from "react-icons";
import {
  LuBriefcase,
  LuCompass,
  LuFolderKanban,
  LuGraduationCap,
  LuPhone,
  LuTarget,
  LuUser,
  LuWrench,
} from "react-icons/lu";

/** Cards on the dashboard; the keys are the section names in dbo.usp_GetDashboard. */
export const sections = {
  work: { label: "Work", href: "/loginWork", icon: LuFolderKanban },
  experience: { label: "Experience", href: "/loginExperience", icon: LuBriefcase },
  skills: { label: "Technical Skills", href: "/loginTechnicalSkills", icon: LuWrench },
  education: { label: "Education", href: "/loginEducation", icon: LuGraduationCap },
  contacts: { label: "Contacts", href: "/loginContacts", icon: LuPhone },
  objective: { label: "Objective", href: "/loginObjective", icon: LuTarget },
  basicDetails: { label: "Basic Details", href: "/loginBasicDetails", icon: LuUser },
  navigation: { label: "Navigation Pane", href: "/loginNavigationPane", icon: LuCompass },
} satisfies Record<string, { label: string; href: string; icon: IconType }>;

export type SectionKey = keyof typeof sections;
