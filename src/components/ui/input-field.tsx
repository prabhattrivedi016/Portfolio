import type { ReactNode } from "react";

interface InputFieldProps {
  /** id of the control inside; links the label (htmlFor), the hint (`${id}-hint`) and the error (`${id}-error`) */
  id?: string;
  label?: ReactNode;
  /** id for the label itself, for controls that use aria-labelledby (checkbox groups, dropdowns) */
  labelId?: string;
  /** shows the * marker; also set `required` on the control itself */
  required?: boolean;

  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;

  layout?: "column" | "row";
}

const InputField = ({
  id,
  label,
  labelId,
  required = false,
  error,
  hint,
  className = "",
  children,
  layout = "column",
}: InputFieldProps) => {
  const isRow = layout === "row";

  const labelNode = label && (
    <label
      id={labelId}
      htmlFor={id}
      className={`mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200 ${
        isRow ? "sm:mb-0 sm:w-40 sm:shrink-0 sm:pt-3.5" : ""
      }`}
    >
      {label}
      {required && (
        <span aria-hidden="true" className="text-red-600 dark:text-red-400">
          {" "}
          *
        </span>
      )}
    </label>
  );

  return (
    <div
      className={`${isRow ? "sm:flex sm:items-start sm:gap-3" : ""} ${className}`}
    >
      {labelNode}
      <div className="min-w-0 flex-1">
        {hint && (
          <p
            id={id ? `${id}-hint` : undefined}
            className="mb-1.5 text-xs text-zinc-500 dark:text-zinc-400"
          >
            {hint}
          </p>
        )}
        {children}
        {error && (
          <p
            id={id ? `${id}-error` : undefined}
            role="alert"
            className="mt-1.5 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default InputField;
