"use client";

import { useEffect } from "react";
import { LuUsers } from "react-icons/lu";
import { DATA_USER_COOKIE } from "@/config/site";

interface UserSelectProps {
  users: { id: number; label: string }[];
  selectedId: number;
  /** The logged-in user */
  ownId: number;
}

/** Lets the admin choose whose data every page shows and saves. */
export function UserSelect({ users, selectedId, ownId }: UserSelectProps) {
  // Other open tabs still show the previous user, so they reload too.
  useEffect(() => {
    const onChange = ({ key }: StorageEvent) => {
      if (key === DATA_USER_COOKIE) window.location.reload();
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, []);

  function choose(id: string) {
    document.cookie = `${DATA_USER_COOKIE}=${id}; path=/; samesite=lax`;
    localStorage.setItem(DATA_USER_COOKIE, `${id} ${Date.now()}`);
    // Full page load, so nothing of the previous user stays in memory.
    window.location.reload();
  }

  return (
    <label
      title="Whose data you see and change"
      className={`flex h-10 min-w-0 items-center gap-2 rounded-lg border px-2 sm:px-3 ${selectedId === ownId ? "border-white/30 bg-white/15" : "border-amber-300 bg-amber-300 text-slate-950"}`}
    >
      <LuUsers aria-hidden="true" className="hidden size-5 shrink-0 sm:block" />
      <select
        aria-label="User whose data you see and change"
        value={selectedId}
        onChange={(event) => choose(event.target.value)}
        className="w-full max-w-24 min-w-0 cursor-pointer truncate bg-transparent font-semibold sm:max-w-44"
      >
        {users.map(({ id, label }) => (
          <option key={id} value={id} className="text-slate-900">
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
