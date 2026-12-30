import type { CSSProperties } from "react";
import { LuArrowUpRight } from "react-icons/lu";
import { Cover } from "@/components/portfolio/cover";
import { TopicIcon } from "@/components/portfolio/icons";
import { Copyright } from "@/components/portfolio/copyright";
import { IntroContacts } from "@/components/portfolio/intro-contacts";
import { ItemList } from "@/components/portfolio/item-list";
import { Scene } from "@/components/portfolio/scene";
import { ProjectImages } from "@/components/portfolio/project-images";
import { UserPhoto } from "@/components/ui/user-photo";
import { designs, stylesVersion, type AnimatedDesignId } from "@/config/portfolio";
import type { SectionKey } from "@/config/sections";
import type { Portfolio, PortfolioItem } from "@/types/portfolio";

/** Position, used for delays, colours and stacking */
const position = (index: number) => ({ "--i": index }) as CSSProperties;

/** Name in single letters, so each can move. Screen readers get the whole name. */
function Name({ name }: { name: string }) {
  const words = name.split(" ");
  return (
    <h1 aria-label={name}>
      {words.map((word, wordIndex) => {
        const before = words.slice(0, wordIndex).join("").length;
        return (
          <span key={wordIndex} className="word" aria-hidden="true">
            {[...word].map((letter, index) => (
              <span key={index} className="letter" style={position(before + index)}>
                {letter}
              </span>
            ))}{" "}
          </span>
        );
      })}
    </h1>
  );
}

function Item({ item, index, section }: { item: PortfolioItem; index: number; section: string }) {
  return (
    <li className="item" style={position(index)}>
      {section === "work" &&
        (item.images?.length ? (
          <ProjectImages images={item.images} title={item.title} />
        ) : (
          <Cover title={item.title} />
        ))}
      {(section === "skills" || section === "contacts") && (
        <span className="icon">
          <TopicIcon name={item.title} group={item.group} />
        </span>
      )}
      <div className="body">
        {item.when && <p className="when">{item.when}</p>}
        <h3>{item.title}</h3>
        {item.sub && <p className="sub">{item.sub}</p>}
        {item.note && <p className="note">{item.note}</p>}
        {item.text && <p className="text">{item.text}</p>}
        {!!item.tags?.length && (
          <ul className="tags">
            {item.tags.map((tag) => (
              <li key={tag}>
                <TopicIcon name={tag} />
                {tag}
              </li>
            ))}
          </ul>
        )}
        {!!item.links?.length && (
          <p className="links">
            {item.links.map(({ label, href }) =>
              href ? (
                <a key={label} href={href}>
                  {label}
                  <LuArrowUpRight aria-hidden="true" />
                </a>
              ) : (
                <span key={label}>{label}</span>
              ),
            )}
          </p>
        )}
      </div>
    </li>
  );
}

/** Animated designs: they differ in layout classes, styles and the moving scene. */
export function AnimatedPage({ data, design }: { data: Portfolio; design: AnimatedDesignId }) {
  const itemsOf = (key: SectionKey) => data.sections.find((section) => section.key === key)?.items ?? [];
  const lead = data.about || itemsOf("objective")[0]?.text;

  return (
    <div className={`pf ${design} ${designs[design].layout}`}>
      {[
        `https://fonts.googleapis.com/css2?family=${designs[design].fonts}&display=swap`,
        "/portfolio/animated/base.css",
        "/portfolio/copyright.css",
        "/portfolio/objective.css",
        "/portfolio/skills.css",
        "/portfolio/images.css",
        "/portfolio/projects.css",
        `/portfolio/animated/${design}.css`,
      ].map((href) => (
        <link
          key={href}
          rel="stylesheet"
          href={href.startsWith("/") ? `${href}?v=${stylesVersion}` : href}
          precedence="default"
        />
      ))}

      <header className="hero">
        <div className="scene" aria-hidden="true">
          <Scene design={design} data={data} />
        </div>
        <div className="intro">
          <div className="me">
            <UserPhoto photo={data.photo} name={data.name} className="photo" />
            <div>
              <Name name={data.name} />
              <p className="role">{data.designation}</p>
            </div>
          </div>
          {lead && <p className="lead">{lead}</p>}
          <IntroContacts data={data} />
        </div>
      </header>

      <nav className="nav" aria-label="Sections">
        <ul>
          {data.sections.map(({ key, label }) => (
            <li key={key}>
              <a href={`#${key}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <main>
        {data.sections.map(({ key, label, items }, index) => (
          <section key={key} id={key} className={`sec ${key}`} style={position(index)}>
            <h2>{label}</h2>
            <ItemList
              items={items}
              render={(item, itemIndex) => (
                <Item key={item.id} item={item} index={itemIndex} section={key} />
              )}
            />
          </section>
        ))}
      </main>

      <Copyright data={data} />
    </div>
  );
}
