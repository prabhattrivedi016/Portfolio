import { LuBell } from "react-icons/lu";
import { SessionTimer } from "@/components/layout/session-timer";
import { UserMenu } from "@/components/layout/user-menu";
import { UserSelect } from "@/components/layout/user-select";
import { adminUserId } from "@/config/site";
import { requireSession } from "@/lib/session";
import { getUsers } from "@/services/user-service";

/** Right side of the dashboard top bar. */
export async function UserArea() {
  const { userId, loginUserId, username, expiresAt } = await requireSession();
  const users = loginUserId === adminUserId ? await getUsers() : [];

  return (
    <>
      {users.length > 0 && (
        <UserSelect
          users={users.map((user) => ({
            id: user.id,
            label: `${user.username}${user.active ? "" : " (inactive)"}`,
          }))}
          selectedId={userId}
          ownId={loginUserId}
        />
      )}
      <SessionTimer expiresAt={expiresAt} />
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
