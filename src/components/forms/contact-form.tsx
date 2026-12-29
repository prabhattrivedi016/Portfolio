"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { Contact } from "@/types/contact";
import type { PickListItem } from "@/types/pick-list";
import {
  contactSchema,
  type ContactErrors,
  type ContactValues,
} from "@/validation/contact-schema";

interface ContactFormProps {
  /** The contact to update; leave out to create a new one */
  contact?: Contact;
  types: PickListItem[];
  /** Type chosen at first for a new contact */
  defaultTypeId?: number;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: ContactValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function ContactForm({
  contact,
  types,
  defaultTypeId,
  nextSequence,
  onSave,
  onCancel,
}: ContactFormProps) {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = contactSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField
        id="contact-typeId"
        label="Contact type"
        required
        error={errors.typeId?.[0]}
      >
        <select
          id="contact-typeId"
          name="typeId"
          autoFocus
          defaultValue={contact?.typeId ?? defaultTypeId ?? ""}
          aria-invalid={!!errors.typeId}
          aria-describedby={errors.typeId && "contact-typeId-error"}
          className="input-field"
        >
          <option value="">Choose a contact type</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.value}
            </option>
          ))}
        </select>
      </InputField>

      <InputField
        id="contact-value"
        label="Contact"
        required
        error={errors.value?.[0]}
      >
        <input
          id="contact-value"
          name="value"
          autoComplete="off"
          defaultValue={contact?.value}
          placeholder="Email, number or link"
          aria-invalid={!!errors.value}
          aria-describedby={errors.value && "contact-value-error"}
          className="input-field"
        />
      </InputField>

      <SequenceField
        id="contact-sequence"
        defaultValue={contact?.sequence ?? nextSequence}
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
          {isPending ? "Saving..." : contact ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
