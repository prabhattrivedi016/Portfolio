"use client";

import { useState, type ReactNode } from "react";
import { LuMenu } from "react-icons/lu";
import { Sidebar } from "@/components/layout/sidebar";
import type { SidebarLink } from "@/types/navigation";

interface DashboardShellProps {
  /** Right side of the top bar; loaded separately because it needs the session */
  userArea: ReactNode;
  /** Sub-menus from the database; not awaited, so the page shows without waiting for them */
  sidebarLinks: Promise<SidebarLink[]>;
  children: ReactNode;
}

export function DashboardShell({
  userArea,
  sidebarLinks,
  children,
}: DashboardShellProps) {
  // Desktop: full sidebar or icon strip. Small screens: a drawer that starts closed.
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const collapsed = !desktopOpen && !drawerOpen;

  function toggleSidebar() {
    if (window.matchMedia("(min-width: 64rem)").matches) {
      setDesktopOpen(collapsed);
      setDrawerOpen(false);
    } else {
      setDrawerOpen((open) => !open);
    }
  }

  return (
    <div className="light-only flex h-dvh flex-col bg-[#f4f6fa] font-(family-name:--font-geist-sans) text-slate-900">
      <header className="z-30 flex h-16 shrink-0 items-center bg-[#0f3a6b] text-white shadow">
        {/* Blank space above the sidebar */}
        <div
          className={`hidden h-full shrink-0 border-r border-white/40 transition-[width] duration-300 motion-reduce:transition-none lg:block ${collapsed ? "w-16" : "w-64"}`}
        />

        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle menu"
            aria-expanded={!collapsed}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/30 bg-white/15 hover:bg-white/25"
          >
            <LuMenu aria-hidden="true" className="size-5" />
          </button>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {userArea}
          </div>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 z-10 bg-black/40 transition-[opacity,visibility] duration-300 motion-reduce:transition-none lg:hidden ${drawerOpen ? "" : "invisible opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 z-20 w-64 overflow-hidden border-r border-slate-200 bg-[#f3f4f7] transition-[width,translate,visibility] duration-300 motion-reduce:transition-none lg:visible lg:static lg:shrink-0 lg:translate-x-0 ${drawerOpen ? "" : "invisible -translate-x-full"} ${collapsed ? "lg:w-16" : ""}`}
        >
          <Sidebar
            links={sidebarLinks}
            collapsed={collapsed}
            onNavigate={() => setDrawerOpen(false)}
          />
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto p-2 sm:p-3">
          {children}
        </main>
      </div>
    </div>
  );
}
