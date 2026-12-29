"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { Objective } from "@/types/objective";
import {
  objectiveSchema,
  type ObjectiveErrors,
  type ObjectiveValues,
} from "@/validation/objective-schema";

interface ObjectiveFormProps {
  /** The row to update; leave out to create a new one */
  objective?: Objective;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: ObjectiveValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function ObjectiveForm({
  objective,
  nextSequence,
  onSave,
  onCancel,
}: ObjectiveFormProps) {
  const [errors, setErrors] = useState<ObjectiveErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = objectiveSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof ObjectiveValues) => ({
    id: `objective-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `objective-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField
        id="objective-title"
        label="Title"
        required
        error={errors.title?.[0]}
      >
        <input
          {...field("title")}
          autoFocus
          autoComplete="off"
          placeholder="Career objective"
          defaultValue={objective?.title}
        />
      </InputField>

      <InputField
        id="objective-description"
        label="Objective"
        required
        error={errors.description?.[0]}
      >
        <textarea
          {...field("description")}
          rows={6}
          defaultValue={objective?.description}
          placeholder="What do you want to achieve?"
        />
      </InputField>

      <SequenceField
        id="objective-sequence"
        defaultValue={objective?.sequence ?? nextSequence}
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
          {isPending ? "Saving..." : objective ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
