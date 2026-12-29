import InputField from "@/components/ui/input-field";

interface SequenceFieldProps {
  id: string;
  defaultValue: number;
  error?: string;
}

/** Position of a record in its list; 1 shows first. */
export const SequenceField = ({ id, defaultValue, error }: SequenceFieldProps) => (
  <InputField id={id} label="Sequence" required error={error}>
    <input
      id={id}
      name="sequence"
      type="number"
      min={1}
      defaultValue={defaultValue}
      aria-invalid={!!error}
      aria-describedby={error && `${id}-error`}
      className="input-field"
    />
  </InputField>
);
