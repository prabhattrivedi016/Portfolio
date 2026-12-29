import type { IconType } from "react-icons";
import { FaCompass } from "react-icons/fa6";

export interface MenuItem {
  label: string;
  href: string;
  icon: IconType;
}

export const menuItems: MenuItem[] = [
  { label: "Navigation Pane", href: "/loginNavigationPane", icon: FaCompass },
];
