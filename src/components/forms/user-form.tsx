"use client";

import { useState, useTransition, type ComponentProps, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import type { PickListItem } from "@/types/pick-list";
import type { User } from "@/types/user";
import {
  newUserSchema,
  userSchema,
  type UserErrors,
  type UserValues,
} from "@/validation/user-schema";

interface UserFormProps {
  /** The user to update; leave out to create a new one */
  user?: User;
  genders: PickListItem[];
  /** Returns an error message, or undefined once saved */
  onSave: (values: UserValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function UserForm({ user, genders, onSave, onCancel }: UserFormProps) {
  const [errors, setErrors] = useState<UserErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = (user ? userSchema : newUserSchema).safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof UserValues) => ({
    id: `user-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `user-${name}-error`,
    className: "input-field",
  });

  const input = (
    name: keyof UserValues,
    label: string,
    { required, ...props }: ComponentProps<"input"> = {},
  ) => (
    <InputField
      id={`user-${name}`}
      label={label}
      required={required}
      error={errors[name]?.[0]}
    >
      <input
        {...field(name)}
        autoComplete="off"
        defaultValue={name === "password" ? "" : (user?.[name] ?? "")}
        {...props}
      />
    </InputField>
  );

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      {input("firstName", "First name", { required: true, autoFocus: true })}
      {input("middleName", "Middle name")}
      {input("lastName", "Last name")}
      {input("username", "Username", { required: true })}
      {input("password", user ? "New password" : "Password", {
        required: !user,
        type: "password",
        autoComplete: "new-password",
        placeholder: user ? "Leave empty to keep it" : "8 characters or more",
      })}
      {input("email", "Email", { type: "email" })}
      {input("contact", "Contact", {
        type: "tel",
        inputMode: "numeric",
        maxLength: 10,
        placeholder: "10 digits",
      })}

      <InputField id="user-gender" label="Gender" error={errors.gender?.[0]}>
        <select {...field("gender")} defaultValue={user?.gender ?? ""}>
          <option value="">Not given</option>
          {genders.map(({ id, value }) => (
            <option key={id} value={value}>
              {value}
            </option>
          ))}
        </select>
      </InputField>

      {input("dateOfBirth", "Date of birth", { type: "date" })}
      {input("address", "Address")}
      {input("github", "GitHub")}
      {input("linkedIn", "LinkedIn")}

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
          {isPending ? "Saving..." : user ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
