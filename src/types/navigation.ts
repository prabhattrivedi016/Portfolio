export interface NavigationItem {
  id: number;
  uniqueId: string;
  title: string;
  url: string;
  active: boolean;
  /** Heading and content are shown on the portfolio */
  visible: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Sub-menu shown in the sidebar */
export interface SidebarLink {
  id: number;
  label: string;
  href: string;
}

/** Row returned by dbo.usp_GetNavigation. */
export interface NavigationRow {
  navigationId: number;
  uniqueId: string;
  subMenuName: string;
  url: string;
  isActive: boolean;
  isVisible: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
