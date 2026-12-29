import type { PickListItem } from "@/types/pick-list";

interface FilterButtonsProps {
  label: string;
  options: PickListItem[];
  /** Chosen option; undefined means All */
  value?: number;
  onChange: (id?: number) => void;
}

export function FilterButtons({
  label,
  options,
  value: selected,
  onChange,
}: FilterButtonsProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2 pb-3">
      {[{ id: undefined, value: "All" }, ...options].map(({ id, value }) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === id}
          onClick={() => onChange(id)}
          className={`h-11 cursor-pointer rounded-lg border px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${selected === id ? "border-[#0b5394] bg-[#0b5394] text-white" : "border-slate-200 bg-white hover:bg-[#eff6ff]"}`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
