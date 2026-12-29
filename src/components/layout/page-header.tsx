import type { ReactNode } from "react";
import Link from "next/link";
import { LuSearch } from "react-icons/lu";

interface PageHeaderProps {
  title: string;
  /** Leave out on pages that have nothing to search */
  search?: {
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
  };
  /** Button shown after the search box */
  action?: ReactNode;
}

export function PageHeader({ title, search, action }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap -mt-1 items-center gap-2 pb-2">
      <div className="mr-auto w-full sm:w-auto">
        <h1 className="text-xl leading-6 font-bold">{title}</h1>
        <nav
          aria-label="Breadcrumb"
          className="text-[13px] leading-4 text-slate-500"
        >
          <ol className="flex flex-wrap gap-x-1.5">
            <li>
              <Link
                href="/loginDashboard"
                className="hover:text-[#0b5394] hover:underline"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">››</li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      </div>
      {search && (
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg bg-white px-3 shadow-sm focus-within:outline-2 focus-within:outline-[#0b5394] sm:max-w-64">
          <LuSearch
            aria-hidden="true"
            className="size-4 shrink-0 text-slate-500"
          />
          <input
            type="search"
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            placeholder={search.placeholder}
            aria-label={search.placeholder}
            className="h-full w-full min-w-0 bg-transparent outline-none sm:text-sm placeholder:text-slate-600"
          />
        </label>
      )}
      {action}
    </div>
  );
}
