import { LuSquarePen } from "react-icons/lu";
import IconButton from "@/components/ui/icon-button";
import StatusToggle from "@/components/ui/status-toggle";

interface TableRecord {
  id: number;
  active: boolean;
  visible?: boolean;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

interface RecordTableProps<T extends TableRecord> {
  records: T[];
  /** Heading and main text of the first column */
  heading: string;
  getTitle: (record: T) => string;
  /** Smaller text under the title */
  getSubtitle?: (record: T) => string;
  /** Columns between the first one and "Created by" */
  columns?: { heading: string; getText: (record: T) => string }[];
  selectedId?: number;
  onSelect: (id: number) => void;
  onEdit: (id: number) => void;
  onToggle: (record: T) => void;
  /** Adds the "Is Visible" column */
  onToggleVisible?: (record: T) => void;
}

/** Columns shown only when the table is wide enough */
const wideCell = "hidden px-2 wrap-anywhere @3xl:table-cell";

/** Table with created, modified, status and edit columns. */
export function RecordTable<T extends TableRecord>({
  records,
  heading,
  getTitle,
  getSubtitle,
  columns = [],
  selectedId,
  onSelect,
  onEdit,
  onToggle,
  onToggleVisible,
}: RecordTableProps<T>) {
  const wideHeadings = [
    ...columns.map((column) => column.heading),
    "Created by",
    "Modified by",
  ];

  return (
    <div className="@container overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#eff6ff] text-[#0f3a6b]">
          <tr>
            <th className="py-3 pl-4">#</th>
            <th className="w-full px-2 @3xl:w-auto">{heading}</th>
            {wideHeadings.map((text) => (
              <th key={text} className={wideCell}>
                {text}
              </th>
            ))}
            {onToggleVisible && <th className={wideCell}>Is Visible</th>}
            <th className="px-2">Status</th>
            <th className="pr-2">
              <span className="sr-only">Edit</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {records.map((record, index) => {
            const { id, createdBy, createdOn, modifiedBy, modifiedOn } = record;
            const isSelected = id === selectedId;
            const title = getTitle(record);
            const visibleToggle = onToggleVisible && (
              <StatusToggle
                label={title}
                active={!!record.visible}
                text={["Visible", "Hidden"]}
                onToggle={() => onToggleVisible(record)}
              />
            );

            return (
              <tr key={id} className={isSelected ? "bg-[#e0ecf8]" : ""}>
                <td
                  className={`border-l-4 pl-3 ${isSelected ? "border-l-[#0b5394]" : "border-l-transparent"}`}
                >
                  {index + 1}
                </td>
                <td className="px-2 py-2">
                  <button
                    type="button"
                    aria-current={isSelected}
                    onClick={() => onSelect(id)}
                    className="min-h-11 w-full cursor-pointer rounded text-left focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <span className="block text-base font-semibold wrap-anywhere">
                      {title}
                    </span>
                    <span className="line-clamp-2 wrap-anywhere text-slate-600">
                      {getSubtitle?.(record)}
                    </span>
                    {/* The other columns, when there is no room for them */}
                    <span className="block text-[13px] text-slate-600 @3xl:hidden">
                      {columns
                        .map((column) => column.getText(record))
                        .filter(Boolean)
                        .join(" · ")}
                      <br />
                      Created by {createdBy} {createdOn}
                      <br />
                      Modified by {modifiedBy || "-"} {modifiedOn}
                    </span>
                  </button>
                </td>
                {columns.map((column) => (
                  <td key={column.heading} className={wideCell}>
                    {/* Wide enough to keep normal words whole */}
                    <span className="block min-w-20">
                      {column.getText(record) || "-"}
                    </span>
                  </td>
                ))}
                {[
                  ["created", createdBy, createdOn],
                  ["modified", modifiedBy, modifiedOn],
                ].map(([key, name, date]) => (
                  <td key={key} className={wideCell}>
                    <span className="block min-w-20">{name || "-"}</span>
                    <span className="block text-[13px] whitespace-nowrap text-slate-500">
                      {date}
                    </span>
                  </td>
                ))}
                {visibleToggle && <td className={wideCell}>{visibleToggle}</td>}
                <td className="px-2">
                  {visibleToggle && (
                    <div className="py-3 @3xl:hidden">{visibleToggle}</div>
                  )}
                  <StatusToggle
                    label={title}
                    active={record.active}
                    onToggle={() => onToggle(record)}
                  />
                </td>
                <td className="pr-2">
                  <IconButton
                    label={`Edit ${title}`}
                    title="Edit"
                    onClick={() => onEdit(id)}
                  >
                    <LuSquarePen aria-hidden="true" className="size-5" />
                  </IconButton>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
