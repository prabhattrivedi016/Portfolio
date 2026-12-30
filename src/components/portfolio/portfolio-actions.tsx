import type { IconType } from "react-icons";
import { LuCalendarPlus, LuDownload } from "react-icons/lu";

const actions: { label: string; icon: IconType }[] = [
  { label: "Export", icon: LuDownload },
  { label: "Schedule a meeting", icon: LuCalendarPlus },
];

/**
 * Buttons in the corner of every design. They do nothing yet. Each is an icon that opens
 * to show its name on hover or keyboard focus. The look is neutral on purpose, so it can
 * be read on any background.
 */
export function PortfolioActions() {
  return (
    <>
      {/* Space under the page on phones, so the buttons never cover its last lines */}
      <div aria-hidden="true" className="h-20 bg-slate-900 sm:hidden" />

      <div className="fixed right-3 bottom-3 z-40 flex gap-2 sm:right-5 sm:bottom-5">
        {actions.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="group inline-flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-slate-900 px-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className="grid grid-cols-[0fr] opacity-0 transition-all duration-300 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none">
              <span className="overflow-hidden whitespace-nowrap">
                <span className="px-2">{label}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
