"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { Experience } from "@/types/experience";
import {
  experienceSchema,
  type ExperienceErrors,
  type ExperienceValues,
} from "@/validation/experience-schema";

interface ExperienceFormProps {
  /** The row to update; leave out to create a new one */
  experience?: Experience;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: ExperienceValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function ExperienceForm({
  experience,
  nextSequence,
  onSave,
  onCancel,
}: ExperienceFormProps) {
  const [errors, setErrors] = useState<ExperienceErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = experienceSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof ExperienceValues) => ({
    id: `experience-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `experience-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField
        id="experience-jobTitle"
        label="Job title"
        required
        error={errors.jobTitle?.[0]}
      >
        <input
          {...field("jobTitle")}
          autoFocus
          autoComplete="off"
          placeholder="Software Engineer"
          defaultValue={experience?.jobTitle}
        />
      </InputField>

      <InputField
        id="experience-company"
        label="Company"
        required
        error={errors.company?.[0]}
      >
        <input
          {...field("company")}
          autoComplete="off"
          placeholder="Company name"
          defaultValue={experience?.company}
        />
      </InputField>

      <InputField
        id="experience-location"
        label="Location"
        error={errors.location?.[0]}
      >
        <input
          {...field("location")}
          autoComplete="off"
          placeholder="City or Remote"
          defaultValue={experience?.location}
        />
      </InputField>

      <InputField
        id="experience-startMonth"
        label="Start month"
        required
        error={errors.startMonth?.[0]}
      >
        <input
          {...field("startMonth")}
          type="month"
          placeholder="YYYY-MM"
          defaultValue={experience?.startMonth}
        />
      </InputField>

      <InputField
        id="experience-endMonth"
        label="End month (empty if current job)"
        error={errors.endMonth?.[0]}
      >
        <input
          {...field("endMonth")}
          type="month"
          placeholder="YYYY-MM"
          defaultValue={experience?.endMonth ?? ""}
        />
      </InputField>

      <InputField
        id="experience-description"
        label="Description"
        error={errors.description?.[0]}
      >
        <textarea
          {...field("description")}
          rows={3}
          defaultValue={experience?.description}
          placeholder="What did you work on?"
        />
      </InputField>

      <SequenceField
        id="experience-sequence"
        defaultValue={experience?.sequence ?? nextSequence}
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
          {isPending ? "Saving..." : experience ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
