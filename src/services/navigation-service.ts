import "server-only";
import sql from "mssql";
import { cache } from "react";
import { formatIndiaDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import type { SessionUser } from "@/types/auth";
import type { NavigationItem, NavigationRow, SidebarLink } from "@/types/navigation";
import type { SaveStatus } from "@/types/save-status";
import type { SaveNavigationValues } from "@/validation/navigation-schema";

function toItem(row: NavigationRow): NavigationItem {
  return {
    id: row.navigationId,
    uniqueId: row.uniqueId,
    title: row.subMenuName,
    url: row.url,
    active: row.isActive,
    visible: row.isVisible,
    sequence: row.sequence,
    createdBy: row.createdBy,
    createdOn: formatIndiaDate(row.createdOn),
    modifiedBy: row.lastModifiedBy ?? "",
    modifiedOn: row.lastModifiedOn ? formatIndiaDate(row.lastModifiedOn) : "",
  };
}

/** Loads every sub-menu of one user with dbo.usp_GetNavigation, once per request. */
export const getNavigation = cache(async (userId: number) => {
  const db = await getDb();
  const result = await db
    .request()
    .input("UserId", sql.Int, userId)
    .execute<NavigationRow>("dbo.usp_GetNavigation");
  return result.recordset.map(toItem);
});

/** Active sub-menus of the logged-in user, for the sidebar. */
export async function getSidebarLinks(): Promise<SidebarLink[]> {
  const session = await getSession();
  if (!session) return [];
  try {
    const items = await getNavigation(session.loginUserId);
    return items
      .filter((item) => item.active)
      .map(({ id, title, url }) => ({
        id,
        label: title,
        href: /^(\/|https?:)/i.test(url) ? url : `/${url}`,
      }));
  } catch (error) {
    // Keep the rest of the dashboard working if the menu can't be loaded.
    console.error("Loading the sidebar failed:", error);
    return [];
  }
}

/** Finds the active sub-menu for a page address, for example ["work"] for /work. */
export async function getSubMenu(slug: string[]) {
  const path = `/${slug.map(decodeURIComponent).join("/")}`.toLowerCase();
  const links = await getSidebarLinks();
  return links.find(
    ({ href }) =>
      href.toLowerCase().split(/[?#]/)[0].replace(/(.)\/$/, "$1") === path,
  );
}

/** Creates (id = 0) or updates (id > 0) a sub-menu with dbo.usp_SaveNavigation. */
export async function saveNavigation(
  values: SaveNavigationValues,
  user: SessionUser,
) {
  const db = await getDb();
  const result = await db
    .request()
    .input("NavigationId", sql.Int, values.id)
    .input("SubMenuName", sql.NVarChar(100), values.title)
    .input("Url", sql.NVarChar(100), values.url)
    .input("IsActive", sql.Bit, values.active)
    .input("IsVisible", sql.Bit, values.visible)
    .input("Sequence", sql.Int, values.sequence)
    .input("UserId", sql.Int, user.userId)
    .input("UserName", sql.VarChar(50), user.username)
    .execute<[SaveStatus & { NavigationId: number }, NavigationRow]>(
      "dbo.usp_SaveNavigation",
    );
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    id: status.NavigationId,
    items: rows.map(toItem),
  };
}

/** Saves the order of all sub-menus with dbo.usp_SaveNavigationSequence. */
export async function saveNavigationSequence(ids: number[], userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("NavigationIds", sql.NVarChar(sql.MAX), JSON.stringify(ids))
    .input("UserId", sql.Int, userId)
    .execute<[SaveStatus, NavigationRow]>("dbo.usp_SaveNavigationSequence");
  const [[status], rows] = result.recordsets;
  if (status.Success !== 1) {
    return { success: false as const, message: status.Message };
  }
  return {
    success: true as const,
    message: status.Message,
    items: rows.map(toItem),
  };
}
