import type { ReactNode } from "react";
import type { PortfolioItem } from "@/types/portfolio";

interface ItemListProps {
  items: PortfolioItem[];
  render: (item: PortfolioItem, index: number) => ReactNode;
}

/** Items of a section. Items with a group, such as skills, get one list under each group name. */
export function ItemList({ items, render }: ItemListProps) {
  const groups = [...new Set(items.map(({ group }) => group))];
  if (!groups.some(Boolean)) return <ol className="items">{items.map(render)}</ol>;

  return (
    <div className="groups">
      {groups.map((group) => (
        <div key={group}>
          <p className="group">{group}</p>
          <ol className="items" aria-label={group}>
            {items.filter((item) => item.group === group).map(render)}
          </ol>
        </div>
      ))}
    </div>
  );
}
