"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { ImagesField } from "@/components/ui/images-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { Work } from "@/types/work";
import {
  workSchema,
  type WorkErrors,
  type WorkValues,
} from "@/validation/work-schema";

interface WorkFormProps {
  /** The row to update; leave out to create a new one */
  project?: Work;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: WorkValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function WorkForm({
  project,
  nextSequence,
  onSave,
  onCancel,
}: WorkFormProps) {
  const [errors, setErrors] = useState<WorkErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = workSchema.safeParse({
      ...Object.fromEntries(data),
      images: JSON.parse(String(data.get("images"))),
    });
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof WorkValues) => ({
    id: `work-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `work-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField
        id="work-projectName"
        label="Project name"
        required
        error={errors.projectName?.[0]}
      >
        <input
          {...field("projectName")}
          autoFocus
          autoComplete="off"
          placeholder="Portfolio website"
          defaultValue={project?.projectName}
        />
      </InputField>

      <InputField
        id="work-role"
        label="Your role"
        error={errors.role?.[0]}
      >
        <input
          {...field("role")}
          autoComplete="off"
          placeholder="Full-stack developer"
          defaultValue={project?.role}
        />
      </InputField>

      <InputField
        id="work-technologies"
        label="Technologies"
        error={errors.technologies?.[0]}
      >
        <input
          {...field("technologies")}
          autoComplete="off"
          placeholder="React, .NET, SQL Server"
          defaultValue={project?.technologies}
        />
      </InputField>

      <InputField
        id="work-liveUrl"
        label="Live link"
        error={errors.liveUrl?.[0]}
      >
        <input
          {...field("liveUrl")}
          type="url"
          autoComplete="off"
          placeholder="https://example.com"
          defaultValue={project?.liveUrl}
        />
      </InputField>

      <InputField
        id="work-codeUrl"
        label="Code link"
        error={errors.codeUrl?.[0]}
      >
        <input
          {...field("codeUrl")}
          type="url"
          autoComplete="off"
          placeholder="https://github.com/name/project"
          defaultValue={project?.codeUrl}
        />
      </InputField>

      <InputField
        id="work-description"
        label="Description"
        error={errors.description?.[0]}
      >
        <textarea
          {...field("description")}
          rows={3}
          defaultValue={project?.description}
          placeholder="What does it do?"
        />
      </InputField>

      <ImagesField
        name="images"
        defaultValue={project?.images}
        error={errors.images?.[0]}
      />

      <SequenceField
        id="work-sequence"
        defaultValue={project?.sequence ?? nextSequence}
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
          {isPending ? "Saving..." : project ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
