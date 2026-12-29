"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { NavigationItem } from "@/types/navigation";
import {
  navigationSchema,
  type NavigationErrors,
  type NavigationValues,
} from "@/validation/navigation-schema";

interface NavigationFormProps {
  /** The item to update; leave out to create a new one */
  item?: NavigationItem;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: NavigationValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function NavigationForm({
  item,
  nextSequence,
  onSave,
  onCancel,
}: NavigationFormProps) {
  const [errors, setErrors] = useState<NavigationErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = navigationSchema.safeParse({
      ...Object.fromEntries(data),
      visible: data.has("visible"),
    });
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField id="title" label="Sub-menu name" required error={errors.title?.[0]}>
        <input
          id="title"
          name="title"
          autoFocus
          autoComplete="off"
          defaultValue={item?.title}
          placeholder="Enter a name"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title && "title-error"}
          className="input-field"
        />
      </InputField>

      <InputField id="url" label="URL" required error={errors.url?.[0]}>
        <input
          id="url"
          name="url"
          autoComplete="off"
          defaultValue={item?.url}
          placeholder="example-page"
          aria-invalid={!!errors.url}
          aria-describedby={errors.url && "url-error"}
          className="input-field"
        />
      </InputField>

      <SequenceField
        id="sequence"
        defaultValue={item?.sequence ?? nextSequence}
        error={errors.sequence?.[0]}
      />

      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
        <input
          type="checkbox"
          name="visible"
          defaultChecked={item?.visible ?? true}
          className="size-5 accent-[#0b5394]"
        />
        Visible on portfolio
      </label>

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
          {isPending ? "Saving..." : item ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
