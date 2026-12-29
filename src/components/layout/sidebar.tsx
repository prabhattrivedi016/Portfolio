"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useState } from "react";
import { FaRegFileLines } from "react-icons/fa6";
import { LuSearch } from "react-icons/lu";
import { Skeleton } from "@/components/ui/skeleton";
import { menuItems, type MenuItem } from "@/config/navigation";
import type { SidebarLink } from "@/types/navigation";

interface SidebarProps {
  links: Promise<SidebarLink[]>;
  /** Show only the icons (large screens) */
  collapsed: boolean;
  /** Called when a link is clicked, to close the drawer on small screens */
  onNavigate: () => void;
}

export function Sidebar({ links, collapsed, onNavigate }: SidebarProps) {
  const [search, setSearch] = useState("");

  const query = collapsed ? "" : search.trim().toLowerCase();
  const listProps = { query, collapsed, onNavigate };

  return (
    <nav aria-label="Main menu" className="flex h-full flex-col p-3">
      <label
        className={`mb-3 flex h-11.5 shrink-0 items-center gap-2.5 overflow-hidden rounded-lg border border-slate-200 bg-white px-3 shadow-sm transition-all duration-300 focus-within:border-[#0f3a6b] motion-reduce:transition-none ${collapsed ? "lg:invisible lg:mb-0 lg:h-0 lg:opacity-0" : ""}`}
      >
        <LuSearch
          aria-hidden="true"
          className="size-4 shrink-0 text-slate-500"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search menu"
          aria-label="Search menu"
          className="h-11 w-full min-w-0 bg-transparent outline-none placeholder:text-slate-400"
        />
      </label>

      <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto">
        <Suspense
          fallback={
            <>
              <MenuList items={menuItems} {...listProps} />
              {["w-20", "w-28", "w-16", "w-24"].map((width) => (
                <li
                  key={width}
                  aria-hidden="true"
                  className="flex h-10 items-center gap-3 px-2.75"
                >
                  <Skeleton className="size-4.5 shrink-0" />
                  {!collapsed && <Skeleton className={`h-4 ${width}`} />}
                </li>
              ))}
            </>
          }
        >
          <LoadedMenu links={links} {...listProps} />
        </Suspense>
      </ul>
    </nav>
  );
}

interface MenuListProps {
  items: (MenuItem & { id?: number })[];
  query: string;
  collapsed: boolean;
  onNavigate: () => void;
  /** Current address, to highlight its link; not known while the menu is loading */
  pathname?: string;
}

/** Sub-menus in the order of the database; fixed items that aren't there come first. */
function LoadedMenu({
  links,
  ...props
}: Omit<MenuListProps, "items" | "pathname"> & Pick<SidebarProps, "links">) {
  const pathname = usePathname();
  const sameLabel = (a: { label: string }, b: { label: string }) =>
    a.label.toLowerCase() === b.label.toLowerCase();
  const loaded = use(links).map((link) => ({
    ...link,
    icon: FaRegFileLines,
    // A sub-menu named like a fixed item sets the position of that item.
    ...menuItems.find((item) => sameLabel(item, link)),
  }));
  const missing = menuItems.filter(
    (item) => !loaded.some((link) => sameLabel(item, link)),
  );
  return (
    <MenuList items={[...missing, ...loaded]} pathname={pathname} {...props} />
  );
}

function MenuList({
  items,
  query,
  collapsed,
  onNavigate,
  pathname,
}: MenuListProps) {
  const matches = items.filter((item) =>
    item.label.toLowerCase().includes(query),
  );

  if (matches.length === 0) {
    return <li className="px-3 py-2 text-sm text-slate-500">No menu found</li>;
  }

  return matches.map(({ id, label, href, icon: Icon }) => {
    const isActive = pathname === href;
    return (
      <li key={id ?? href}>
        <Link
          href={href}
          onClick={onNavigate}
          aria-current={isActive ? "page" : undefined}
          title={collapsed ? label : undefined}
          className={`flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.75 text-[15px] font-semibold transition-colors hover:bg-slate-200/70 ${
            isActive ? "bg-slate-200/80 text-[#0f3a6b]" : "text-slate-800"
          }`}
        >
          <Icon aria-hidden="true" className="size-4.5 shrink-0" />
          <span
            className={`min-w-0 flex-1 truncate transition-opacity duration-300 motion-reduce:transition-none ${collapsed ? "lg:opacity-0" : ""}`}
          >
            {label}
          </span>
        </Link>
      </li>
    );
  });
}
