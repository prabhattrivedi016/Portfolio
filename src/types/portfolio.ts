export interface PortfolioLink {
  label: string;
  /** Missing when the value can't be opened as a link */
  href?: string;
}

/** One project, job, skill... in the shape every design uses */
export interface PortfolioItem {
  id: number;
  title: string;
  /** Second line, for example the company */
  sub?: string;
  /** Heading the item is listed under, for example the skill group */
  group?: string;
  /** Period or place */
  when?: string;
  /** Short extra, for example the grade or level */
  note?: string;
  text?: string;
  tags?: string[];
  /** Addresses of pictures that change in a loop */
  images?: string[];
  links?: PortfolioLink[];
}

export interface PortfolioSection {
  /** Name in config/sections.ts, or menu-<id> for other sub-menus */
  key: string;
  /** Name from the Navigation Pane */
  label: string;
  items: PortfolioItem[];
}

export interface Portfolio {
  name: string;
  /** First letters of the first and last name */
  initials: string;
  /** For the copyright line */
  year: number;
  designation: string;
  about: string;
  address: string;
  /** Address of the photo; empty when there is none */
  photo: string;
  /** In the order of the Navigation Pane */
  sections: PortfolioSection[];
}
