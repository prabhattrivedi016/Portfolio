"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { Education } from "@/types/education";
import {
  educationSchema,
  type EducationErrors,
  type EducationValues,
} from "@/validation/education-schema";

interface EducationFormProps {
  /** The row to update; leave out to create a new one */
  education?: Education;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: EducationValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function EducationForm({
  education,
  nextSequence,
  onSave,
  onCancel,
}: EducationFormProps) {
  const [errors, setErrors] = useState<EducationErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = educationSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof EducationValues) => ({
    id: `education-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `education-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField
        id="education-degree"
        label="Degree"
        required
        error={errors.degree?.[0]}
      >
        <input
          {...field("degree")}
          autoFocus
          autoComplete="off"
          placeholder="Bachelor of Technology"
          defaultValue={education?.degree}
        />
      </InputField>

      <InputField
        id="education-fieldOfStudy"
        label="Field of study"
        error={errors.fieldOfStudy?.[0]}
      >
        <input
          {...field("fieldOfStudy")}
          autoComplete="off"
          placeholder="Computer Science"
          defaultValue={education?.fieldOfStudy}
        />
      </InputField>

      <InputField
        id="education-institution"
        label="Institution"
        required
        error={errors.institution?.[0]}
      >
        <input
          {...field("institution")}
          autoComplete="off"
          placeholder="School, college or university"
          defaultValue={education?.institution}
        />
      </InputField>

      <InputField
        id="education-startYear"
        label="Start year"
        required
        error={errors.startYear?.[0]}
      >
        <input
          {...field("startYear")}
          type="number"
          min={1950}
          max={2100}
          defaultValue={education?.startYear}
        />
      </InputField>

      <InputField
        id="education-endYear"
        label="End year"
        error={errors.endYear?.[0]}
      >
        <input
          {...field("endYear")}
          type="number"
          min={1950}
          max={2100}
          placeholder="Leave empty if still studying"
          defaultValue={education?.endYear ?? ""}
        />
      </InputField>

      <InputField
        id="education-grade"
        label="Grade"
        error={errors.grade?.[0]}
      >
        <input
          {...field("grade")}
          autoComplete="off"
          placeholder="8.5 CGPA or 85%"
          defaultValue={education?.grade}
        />
      </InputField>

      <SequenceField
        id="education-sequence"
        defaultValue={education?.sequence ?? nextSequence}
        error={errors.sequence?.[0]}
      />

      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={isPending}
          className="flex-1 bg-[#0b5394] hover:bg-[#0f3a6b]"
        >
          {isPending ? "Saving..." : education ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
