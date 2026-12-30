import "server-only";
import { createHash } from "node:crypto";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { defaultDesign, type DesignId } from "@/config/portfolio";
import { sections, type SectionKey } from "@/config/sections";
import { skillLevels } from "@/config/skills";
import { formatMonth } from "@/lib/date";
import { getBasicDetails } from "@/services/basic-details-service";
import { getContacts } from "@/services/contact-service";
import { getEducation } from "@/services/education-service";
import { getExperience } from "@/services/experience-service";
import { getNavigation } from "@/services/navigation-service";
import { getObjective } from "@/services/objective-service";
import { getPortfolioDesigns } from "@/services/portfolio-design-service";
import { getSkills } from "@/services/skill-service";
import { getWork } from "@/services/work-service";
import type { BasicDetails } from "@/types/basic-details";
import type { Contact } from "@/types/contact";
import type {
  Portfolio,
  PortfolioItem,
  PortfolioLink,
  PortfolioSection,
} from "@/types/portfolio";

const TAG = "portfolio";

/** Call after every save in the admin panel, so the public site shows it at once. */
export function refreshPortfolio() {
  revalidateTag(TAG, { expire: 0 });
}

/** Design chosen in the admin panel. */
export async function getSelectedDesign(userId: number) {
  "use cache";
  cacheTag(TAG);
  cacheLife({ stale: 0, revalidate: 60, expire: 240 });

  const designs = await getPortfolioDesigns(userId);
  return (designs.find(({ selected }) => selected)?.code ?? defaultDesign) as DesignId;
}

/**
 * Name, photo and address at the top of the portfolio. They stay when Basic Details is
 * inactive; only its section is hidden then.
 */
const pickPerson = (details: BasicDetails[]) => active(details)[0] ?? details[0];

/** Photo of the person shown on the portfolio, as a data URL. */
export async function getPhoto(userId: number) {
  "use cache";
  cacheTag(TAG);
  cacheLife({ stale: 0, revalidate: 60, expire: 240 });

  return pickPerson(await getBasicDetails(userId))?.photo ?? "";
}

const active = <T extends { active: boolean }>(rows: T[]) =>
  rows.filter((row) => row.active);

/** Admin page address of each section on the portfolio */
const pages = {
  ...Object.fromEntries(Object.entries(sections).map(([key, { href }]) => [key, href])),
  dashboard: "/loginDashboard",
  portfolioDesign: "/loginPortfolioDesign",
};

const sectionKey = (url: string) =>
  Object.entries(pages).find(
    ([, href]) => href.toLowerCase() === url.toLowerCase(),
  )?.[0];

const link = (label: string, url: string): PortfolioLink[] =>
  /^https?:\/\//i.test(url) ? [{ label, href: url }] : [];

function contactLink({ type, value }: Contact): PortfolioLink {
  const digits = value.replace(/[^\d+]/g, "");
  const label = value.replace(/^https?:\/\/(www\.)?|\/$/g, "");
  if (/^https?:\/\//i.test(value)) return { label, href: value };
  if (/^\S+@\S+$/.test(value)) return { label, href: `mailto:${value}` };
  if (digits.length < 7) return { label };
  // Ten digits without a country code is an Indian number.
  const phone = /^\d{10}$/.test(digits) ? `+91${digits}` : digits;
  return /whatsapp/i.test(type)
    ? { label, href: `https://wa.me/${phone.replace("+", "")}` }
    : { label, href: `tel:${phone}` };
}

/**
 * Everything the public site shows of one user: active rows of the visible sub-menus, in the
 * order set in the admin panel. Date of birth and gender are left out on purpose.
 */
export async function getPortfolio(userId: number): Promise<Portfolio> {
  "use cache";
  cacheTag(TAG);
  // Changes made directly in the database show within a minute.
  cacheLife({ stale: 0, revalidate: 60, expire: 240 });

  const [menu, designs, details, work, experience, skills, education, contacts, objective] =
    await Promise.all([
      getNavigation(userId),
      getPortfolioDesigns(userId),
      getBasicDetails(userId),
      getWork(userId),
      getExperience(userId),
      getSkills(userId),
      getEducation(userId),
      getContacts(userId),
      getObjective(userId),
    ]);
  const person = pickPerson(details);

  const items: Partial<Record<SectionKey, PortfolioItem[]>> = {
    basicDetails: person?.active ? [
      {
        id: person.id,
        title: person.fullName,
        sub: person.designation,
        when: person.address,
        text: person.about,
      },
    ] : undefined,
    work: active(work).map((row) => ({
      id: row.id,
      title: row.projectName,
      sub: row.role,
      text: row.description,
      tags: row.technologies.split(",").map((tag) => tag.trim()).filter(Boolean),
      images: row.images,
      links: [...link("Open project", row.liveUrl), ...link("View code", row.codeUrl)],
    })),
    experience: active(experience).map((row) => ({
      id: row.id,
      title: row.jobTitle,
      sub: [row.company, row.location].filter(Boolean).join(", "),
      when: `${formatMonth(row.startMonth)} to ${row.endMonth ? formatMonth(row.endMonth) : "now"}`,
      text: row.description,
    })),
    skills: active(skills).map((row) => ({
      id: row.id,
      title: row.name,
      group: row.group,
      note: [
        row.level && skillLevels[row.level - 1],
        row.years > 0 && `${row.years} ${row.years === 1 ? "year" : "years"}`,
      ]
        .filter(Boolean)
        .join(", "),
      text: row.description,
    })),
    education: active(education).map((row) => ({
      id: row.id,
      title: [row.degree, row.fieldOfStudy].filter(Boolean).join(", "),
      sub: row.institution,
      when:
        row.endYear === row.startYear
          ? `${row.startYear}`
          : `${row.startYear} to ${row.endYear ?? "now"}`,
      note: row.grade,
    })),
    contacts: active(contacts).map((row) => ({
      id: row.id,
      title: row.type,
      links: [contactLink(row)],
    })),
    objective: active(objective).map((row) => ({
      id: row.id,
      title: row.title,
      text: row.description,
    })),
  };

  // Every visible sub-menu; one with its own rows needs at least one active row.
  const shown: PortfolioSection[] = menu
    .filter(({ visible }) => visible)
    .map(({ id, title, url }) => {
      const key = sectionKey(url) ?? `menu-${id}`;
      return { key, label: title, items: items[key as SectionKey] ?? [] };
    })
    .filter(({ key, items: rows }) => !(key in items) || rows.length);
  const filled = shown.filter((section) => section.items.length);

  // These admin pages have no rows to show, so they tell about the portfolio itself.
  const facts: Record<string, PortfolioItem[]> = {
    navigation: filled.map(({ key, label }, id) => ({
      id,
      title: label,
      links: [{ label: "Go to section", href: `#${key}` }],
    })),
    dashboard: filled.map(({ label, items: { length } }, id) => ({
      id,
      title: label,
      sub: `${length} ${length === 1 ? "entry" : "entries"}`,
    })),
    portfolioDesign: designs
      .filter(({ selected }) => selected)
      .map(({ id, name, type }) => ({ id, title: name, sub: `${type} design` })),
  };

  const words = (person?.fullName ?? "Portfolio").split(/\s+/);
  return {
    name: person?.fullName ?? "Portfolio",
    initials: [...new Set([words[0], words[words.length - 1]])]
      .map((word) => word[0])
      .join("")
      .toUpperCase(),
    year: new Date().getFullYear(),
    designation: person?.designation ?? "",
    about: person?.about ?? "",
    address: person?.address ?? "",
    photo: person?.photo
      ? `/api/photo?v=${createHash("sha256").update(person.photo).digest("hex").slice(0, 12)}`
      : "",
    sections: shown.map((section) => ({
      ...section,
      items: facts[section.key] ?? section.items,
    })),
  };
}
