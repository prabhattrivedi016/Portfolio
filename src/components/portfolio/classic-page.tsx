import type { CSSProperties } from "react";
import { Art } from "@/components/portfolio/classic-art";
import { Copyright } from "@/components/portfolio/copyright";
import { TopicIcon } from "@/components/portfolio/icons";
import { IntroContacts } from "@/components/portfolio/intro-contacts";
import { ItemList } from "@/components/portfolio/item-list";
import { ProjectImages } from "@/components/portfolio/project-images";
import { UserPhoto } from "@/components/ui/user-photo";
import { designs, stylesVersion, type ClassicDesignId } from "@/config/portfolio";
import type { Portfolio, PortfolioItem } from "@/types/portfolio";

/** Position, for designs that colour or number by it */
const position = (index: number) => ({ "--i": index }) as CSSProperties;

function Item({ item, index }: { item: PortfolioItem; index: number }) {
  return (
    <li className="item" style={position(index)} data-symbol={item.title.slice(0, 2)}>
      {!!item.images?.length && <ProjectImages images={item.images} title={item.title} />}
      {item.group && (
        <span className="icon">
          <TopicIcon name={item.title} group={item.group} />
        </span>
      )}
      <div className="head">
        <h3>{item.title}</h3>
        {item.when && <p className="when">{item.when}</p>}
      </div>
      {item.sub && <p className="sub">{item.sub}</p>}
      {item.note && <p className="note">{item.note}</p>}
      {item.text && <p className="text">{item.text}</p>}
      {!!item.tags?.length && (
        <ul className="tags">
          {item.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      {!!item.links?.length && (
        <p className="links">
          {item.links.map(({ label, href }) =>
            href ? (
              <a key={label} href={href}>
                {label}
              </a>
            ) : (
              <span key={label}>{label}</span>
            ),
          )}
        </p>
      )}
    </li>
  );
}

/** Classic designs: one shared markup; only the styles and artwork differ. */
export function ClassicPage({ data, design }: { data: Portfolio; design: ClassicDesignId }) {
  return (
    <div className={`pc ${design}`}>
      {[
        `https://fonts.googleapis.com/css2?family=${designs[design].fonts}&display=swap`,
        "/portfolio/classic/base.css",
        "/portfolio/copyright.css",
        "/portfolio/objective.css",
        "/portfolio/skills.css",
        "/portfolio/images.css",
        "/portfolio/projects.css",
        `/portfolio/classic/${design}.css`,
      ].map((href) => (
        <link
          key={href}
          rel="stylesheet"
          href={href.startsWith("/") ? `${href}?v=${stylesVersion}` : href}
          precedence="default"
        />
      ))}

      <header className="hero">
        <div className="intro">
          <div className="me">
            <UserPhoto photo={data.photo} name={data.name} className="photo" />
            <div>
              <h1>{data.name}</h1>
              <p className="role">{data.designation}</p>
            </div>
          </div>
          {data.about && <p className="about">{data.about}</p>}
          <IntroContacts data={data} />
        </div>
        <Art design={design} data={data} />
      </header>

      <nav className="nav" aria-label="Sections">
        <ul>
          {data.sections.map(({ key, label }, index) => (
            <li key={key} style={position(index)}>
              <a href={`#${key}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="sections">
        {data.sections.map(({ key, label, items }, index) => (
          <section key={key} id={key} className={`sec ${key}`} style={position(index)}>
            <h2>{label}</h2>
            <ItemList
              items={items}
              render={(item, itemIndex) => (
                <Item key={item.id} item={item} index={itemIndex} />
              )}
            />
          </section>
        ))}
      </main>

      <Copyright data={data} />
    </div>
  );
}
