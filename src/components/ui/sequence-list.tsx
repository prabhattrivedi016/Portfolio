"use client";

import { useState, useTransition, type PointerEvent } from "react";
import { LuChevronDown, LuChevronUp, LuGripVertical } from "react-icons/lu";
import Button from "@/components/ui/button";
import IconButton from "@/components/ui/icon-button";

/** Height of a row plus the gap below it, in pixels */
const STEP = 60;

interface SequenceListProps {
  records: { id: number; title: string; subtitle?: string; active: boolean }[];
  /** Gets every id in the new order. Returns an error message, or undefined once saved */
  onSave: (ids: number[]) => Promise<string | undefined>;
  onCancel: () => void;
  /** Gets every id after each move, for a parent that keeps the order itself */
  onChange?: (ids: number[]) => void;
  /** Set by that parent: whether there is something to save */
  isChanged?: boolean;
}

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Rows that can be dragged, or moved with the arrow buttons, into a new order. */
export function SequenceList({
  records,
  onSave,
  onCancel,
  onChange,
  isChanged: isChangedByParent,
}: SequenceListProps) {
  const [rows, setRows] = useState(records);
  const [drag, setDrag] = useState<{ from: number; startY: number; offset: number }>();
  const [moved, setMoved] = useState("");
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const isChanged =
    isChangedByParent ?? rows.some((row, index) => row.id !== records[index].id);
  const target =
    drag &&
    Math.min(rows.length - 1, Math.max(0, drag.from + Math.round(drag.offset / STEP)));

  function moveRow(from: number, to: number) {
    if (from === to) return;
    const next = move(rows, from, to);
    setRows(next);
    onChange?.(next.map(({ id }) => id));
    setMoved(`${rows[from].title} moved to position ${to + 1}`);
  }

  function startDrag(event: PointerEvent<HTMLLIElement>, from: number) {
    const element = event.target as Element;
    if (isPending || event.button !== 0 || element.closest("button")) return;
    // On touch screens only the handle drags, so the page can still be scrolled.
    if (event.pointerType === "touch" && !element.closest("[data-handle]")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ from, startY: event.clientY, offset: 0 });
  }

  function endDrag() {
    if (!drag || target === undefined) return;
    moveRow(drag.from, target);
    setDrag(undefined);
  }

  /** How far a row is from its place while another one is dragged over it */
  function getShift(index: number) {
    if (!drag || target === undefined) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= target) return -STEP;
    if (index < drag.from && index >= target) return STEP;
    return 0;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <p className="mr-auto text-sm text-slate-600">
          Drag a row to its new place, then save.
        </p>
        <Button variant="secondary" className="h-10 text-sm" disabled={isPending} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          className="h-10 bg-[#0b5394] text-sm hover:bg-[#0f3a6b]"
          disabled={!isChanged}
          isLoading={isPending}
          onClick={() =>
            startTransition(async () => setError(await onSave(rows.map(({ id }) => id))))
          }
        >
          {isPending ? "Saving..." : "Save Sequence"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="pb-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      <ol className="space-y-1">
        {rows.map((row, index) => {
          const isDragged = index === drag?.from;
          return (
            <li
              key={row.id}
              onPointerDown={(event) => startDrag(event, index)}
              onPointerMove={(event) =>
                isDragged && setDrag({ ...drag, offset: event.clientY - drag.startY })
              }
              onPointerUp={endDrag}
              onPointerCancel={() => setDrag(undefined)}
              style={{ transform: `translateY(${getShift(index)}px)` }}
              className={`relative flex h-14 items-center gap-2 rounded-lg border pr-1 select-none ${
                isDragged
                  ? "z-10 cursor-grabbing border-[#0b5394] bg-[#e0ecf8] shadow-lg"
                  : `cursor-grab border-slate-200 bg-white ${drag ? "transition-transform" : ""}`
              }`}
            >
              <span
                data-handle
                aria-hidden="true"
                className="grid h-full w-10 shrink-0 touch-none place-items-center text-slate-500"
              >
                <LuGripVertical className="size-5" />
              </span>
              <span className="w-6 shrink-0 text-sm text-slate-600">{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{row.title}</span>
                <span className="block truncate text-[13px] text-slate-600">
                  {row.subtitle}
                  {!row.active && " (inactive)"}
                </span>
              </span>
              <IconButton
                label={`Move ${row.title} up`}
                title="Move up"
                disabled={index === 0 || isPending}
                onClick={() => moveRow(index, index - 1)}
              >
                <LuChevronUp aria-hidden="true" className="size-5" />
              </IconButton>
              <IconButton
                label={`Move ${row.title} down`}
                title="Move down"
                disabled={index === rows.length - 1 || isPending}
                onClick={() => moveRow(index, index + 1)}
              >
                <LuChevronDown aria-hidden="true" className="size-5" />
              </IconButton>
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="sr-only">
        {moved}
      </p>
    </div>
  );
}
