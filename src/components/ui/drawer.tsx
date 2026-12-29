import type { ReactNode } from "react";
import { LuX } from "react-icons/lu";
import IconButton from "@/components/ui/icon-button";

interface DrawerProps {
  title?: string;
  /** Success message shown above the title */
  message: string;
  /** Only matters below the lg size; larger screens always show the drawer */
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Side panel on large screens, bottom sheet on smaller ones. */
export function Drawer({ title, message, isOpen, onClose, children }: DrawerProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close details"
          tabIndex={-1}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
      <aside
        aria-label="Details"
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm lg:sticky lg:top-0 lg:z-auto lg:block lg:max-h-none lg:rounded-2xl ${isOpen ? "" : "hidden"}`}
      >
        <IconButton
          label="Close"
          onClick={onClose}
          className="float-right lg:hidden"
        >
          <LuX aria-hidden="true" className="size-5" />
        </IconButton>
        <p role="status" className="text-sm font-semibold text-green-700">
          {message}
        </p>
        <h2 className="mb-3 text-lg font-bold wrap-anywhere">{title}</h2>
        {children}
      </aside>
    </>
  );
}
