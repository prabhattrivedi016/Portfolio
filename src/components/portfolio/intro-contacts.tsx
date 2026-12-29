import { LuMapPin } from "react-icons/lu";
import { TopicIcon } from "@/components/portfolio/icons";
import type { Portfolio } from "@/types/portfolio";

/** Every contact with its text and, when it can be opened, its link */
const contactLinks = (data: Portfolio) =>
  (data.sections.find(({ key }) => key === "contacts")?.items ?? []).flatMap(
    ({ id, title, links }) => (links ?? []).map((link) => ({ id, title, ...link })),
  );

/** First section: email, phone and address as text, then a button for each web link. */
export function IntroContacts({ data }: { data: Portfolio }) {
  const contacts = contactLinks(data);
  const isWeb = (href?: string) => href?.startsWith("http");
  const facts = contacts.filter(({ href }) => !isWeb(href));
  const buttons = contacts.filter(({ href }) => isWeb(href));

  return (
    <>
      {(facts.length > 0 || data.address) && (
        <ul className="facts">
          {facts.map(({ id, title, label, href }) => (
            <li key={id}>
              <TopicIcon name={title} />
              {href ? (
                <a href={href} aria-label={`${title}: ${label}`}>
                  {label}
                </a>
              ) : (
                label
              )}
            </li>
          ))}
          {data.address && (
            <li>
              <LuMapPin aria-hidden="true" />
              {data.address}
            </li>
          )}
        </ul>
      )}
      {buttons.length > 0 && (
        <p className="cta">
          {buttons.map(({ id, title, href }) => (
            <a key={id} href={href}>
              <TopicIcon name={title} />
              {title}
            </a>
          ))}
        </p>
      )}
    </>
  );
}
