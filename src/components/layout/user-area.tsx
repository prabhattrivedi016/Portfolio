import { LuBell, LuShieldCheck } from "react-icons/lu";
import { SessionTimer } from "@/components/layout/session-timer";
import { UserMenu } from "@/components/layout/user-menu";
import { roles } from "@/data/dashboard";
import { minutesUntil } from "@/lib/date";
import { requireSession } from "@/lib/session";

/** Right side of the dashboard top bar. */
export async function UserArea() {
  const { username, expiresAt } = await requireSession();

  return (
    <>
      <label className="hidden h-10 items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-3 md:flex">
        <LuShieldCheck aria-hidden="true" className="size-5" />
        <select
          aria-label="Role"
          className="cursor-pointer bg-transparent font-semibold"
        >
          {roles.map((role) => (
            <option key={role} className="text-slate-900">
              {role}
            </option>
          ))}
        </select>
      </label>
      <SessionTimer
        expiresAt={expiresAt}
        initialMinutes={minutesUntil(expiresAt)}
      />
      <button
        type="button"
        aria-label="Notifications"
        className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/30 bg-white/15 hover:bg-white/25"
      >
        <LuBell aria-hidden="true" className="size-5" />
        <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500" />
      </button>
      <UserMenu username={username} />
    </>
  );
}
