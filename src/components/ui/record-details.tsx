import { LuSquarePen } from "react-icons/lu";
import Button from "@/components/ui/button";
import StatusToggle from "@/components/ui/status-toggle";

interface RecordDetailsProps {
  /** Name and value pairs shown above the status */
  fields: [name: string, value: string][];
  record: {
    active: boolean;
    visible?: boolean;
    /** Left out for records without an order */
    sequence?: number;
    createdBy: string;
    createdOn: string;
    modifiedBy: string;
    modifiedOn: string;
  };
  title: string;
  editLabel: string;
  onToggle: () => void;
  /** Adds the "Is Visible" switch */
  onToggleVisible?: () => void;
  onEdit: () => void;
}

const labelClass = "text-[11px] font-bold tracking-wide text-slate-500 uppercase";

function Fields({ fields }: Pick<RecordDetailsProps, "fields">) {
  return fields.map(([name, value]) => (
    <div key={name}>
      <dt className={labelClass}>{name}</dt>
      <dd className="wrap-anywhere whitespace-pre-line">{value || "-"}</dd>
    </div>
  ));
}

/** Read-only details in the drawer, with the status switch and edit button. */
export function RecordDetails({
  fields,
  record,
  title,
  editLabel,
  onToggle,
  onToggleVisible,
  onEdit,
}: RecordDetailsProps) {
  return (
    <>
      <dl className="space-y-2.5">
        <Fields
          fields={
            record.sequence === undefined
              ? fields
              : [...fields, ["Sequence", String(record.sequence)]]
          }
        />
        {onToggleVisible && (
          <div>
            <dt className={`${labelClass} mb-1`}>Is Visible</dt>
            <dd>
              <StatusToggle
                label={title}
                active={!!record.visible}
                text={["Visible", "Hidden"]}
                onToggle={onToggleVisible}
              />
            </dd>
          </div>
        )}
        <div>
          <dt className={`${labelClass} mb-1`}>Status</dt>
          <dd>
            <StatusToggle
              label={title}
              active={record.active}
              onToggle={onToggle}
            />
          </dd>
        </div>
      </dl>
      <dl className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-3">
        <Fields
          fields={[
            ["Created by", record.createdBy],
            ["Created on", record.createdOn],
            ["Modified by", record.modifiedBy],
            ["Modified on", record.modifiedOn],
          ]}
        />
      </dl>
      <Button
        onClick={onEdit}
        className="mt-4 h-10 w-full text-sm bg-[#0b5394] hover:bg-[#0f3a6b]"
      >
        <LuSquarePen aria-hidden="true" className="size-4" />
        {editLabel}
      </Button>
    </>
  );
}
