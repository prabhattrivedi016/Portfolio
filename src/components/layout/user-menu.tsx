"use client";

import { LuChevronDown, LuLogOut } from "react-icons/lu";

export function UserMenu({ username }: { username: string }) {
  async function logout() {
    const response = await fetch("/api/logout", { method: "POST" });
    if (response.ok) window.location.replace("/login"); // clears the pages in memory
  }

  return (
    <details
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
    >
      <summary
        aria-label={`Account menu for ${username}`}
        className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full bg-white p-1 pr-3 text-sm font-medium text-slate-900"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#0f3a6b] text-xs font-bold text-white uppercase">
          {username.slice(0, 2)}
        </span>
        <span className="hidden max-w-36 truncate capitalize sm:block">
          {username}
        </span>
        <LuChevronDown aria-hidden="true" className="size-4 text-slate-500" />
      </summary>
      <div className="absolute right-0 mt-2 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
        <button
          type="button"
          onClick={logout}
          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-800 hover:bg-slate-100"
        >
          <LuLogOut aria-hidden="true" className="size-4" />
          Log out
        </button>
      </div>
    </details>
  );
}
