interface StatusToggleProps {
  label: string;
  active: boolean;
  /** Words for on and off */
  text?: [on: string, off: string];
  onToggle: () => void;
}

const StatusToggle = ({
  label,
  active,
  text = ["Active", "Inactive"],
  onToggle,
}: StatusToggleProps) => (
  <span className="flex shrink-0 items-center gap-2 text-sm font-semibold">
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`${label} ${text[0].toLowerCase()}`}
      onClick={onToggle}
      className={`relative h-7 w-12 cursor-pointer rounded-full transition-colors before:absolute before:-inset-y-2 before:inset-x-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 motion-reduce:transition-none ${active ? "bg-blue-500" : "bg-slate-400"}`}
    >
      <span
        className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${active ? "translate-x-5" : ""}`}
      />
    </button>
    <span className={`w-14 ${active ? "text-green-700" : "text-slate-500"}`}>
      {active ? text[0] : text[1]}
    </span>
  </span>
);

export default StatusToggle;
