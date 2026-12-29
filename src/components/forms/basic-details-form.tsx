"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { PhotoField } from "@/components/ui/photo-field";
import { SequenceField } from "@/components/ui/sequence-field";
import type { BasicDetails } from "@/types/basic-details";
import type { PickListItem } from "@/types/pick-list";
import {
  basicDetailsSchema,
  type BasicDetailsErrors,
  type BasicDetailsValues,
} from "@/validation/basic-details-schema";

interface BasicDetailsFormProps {
  /** The row to update; leave out to create a new one */
  details?: BasicDetails;
  genders: PickListItem[];
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: BasicDetailsValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function BasicDetailsForm({
  details,
  genders,
  nextSequence,
  onSave,
  onCancel,
}: BasicDetailsFormProps) {
  const [errors, setErrors] = useState<BasicDetailsErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = basicDetailsSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof BasicDetailsValues) => ({
    id: `basic-details-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `basic-details-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <PhotoField name="photo" defaultValue={details?.photo} error={errors.photo?.[0]} />

      <InputField
        id="basic-details-fullName"
        label="Full name"
        required
        error={errors.fullName?.[0]}
      >
        <input
          {...field("fullName")}
          autoFocus
          autoComplete="name"
          placeholder="Your full name"
          defaultValue={details?.fullName}
        />
      </InputField>

      <InputField
        id="basic-details-designation"
        label="Designation"
        required
        error={errors.designation?.[0]}
      >
        <input
          {...field("designation")}
          autoComplete="organization-title"
          placeholder="Software Engineer"
          defaultValue={details?.designation}
        />
      </InputField>

      <InputField
        id="basic-details-dateOfBirth"
        label="Date of birth"
        error={errors.dateOfBirth?.[0]}
      >
        <input
          {...field("dateOfBirth")}
          type="date"
          defaultValue={details?.dateOfBirth ?? ""}
        />
      </InputField>

      <InputField
        id="basic-details-genderId"
        label="Gender"
        error={errors.genderId?.[0]}
      >
        <select {...field("genderId")} defaultValue={details?.genderId ?? ""}>
          <option value="">Not given</option>
          {genders.map((gender) => (
            <option key={gender.id} value={gender.id}>
              {gender.value}
            </option>
          ))}
        </select>
      </InputField>

      <InputField
        id="basic-details-address"
        label="Address"
        error={errors.address?.[0]}
      >
        <textarea
          {...field("address")}
          rows={2}
          defaultValue={details?.address}
          placeholder="City, state, country"
        />
      </InputField>

      <InputField
        id="basic-details-about"
        label="About me"
        error={errors.about?.[0]}
      >
        <textarea
          {...field("about")}
          rows={4}
          defaultValue={details?.about}
          placeholder="A few lines about you"
        />
      </InputField>

      <SequenceField
        id="basic-details-sequence"
        defaultValue={details?.sequence ?? nextSequence}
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
          {isPending ? "Saving..." : details ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
