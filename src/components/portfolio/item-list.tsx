import type { CSSProperties, ReactNode } from "react";
import type { PortfolioItem } from "@/types/portfolio";

interface ItemListProps {
  items: PortfolioItem[];
  render: (item: PortfolioItem, index: number) => ReactNode;
}

/** Tiles in a line of a group: all of them up to ten, more are split into equal lines */
const columns = (count: number) => Math.ceil(count / Math.ceil(count / 10));

/** Items of a section. Items with a group, such as skills, get one list under each group name. */
export function ItemList({ items, render }: ItemListProps) {
  const groups = [...new Set(items.map(({ group }) => group))];
  if (!groups.some(Boolean)) return <ol className="items">{items.map(render)}</ol>;

  return (
    <div className="groups">
      {groups.map((group) => {
        const members = items.filter((item) => item.group === group);
        return (
          <div key={group} style={{ "--n": columns(members.length) } as CSSProperties}>
            <p className="group">{group}</p>
            <ol className="items" aria-label={group}>
              {members.map(render)}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
