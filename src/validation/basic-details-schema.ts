import { z } from "zod";
import { sequence } from "@/validation/sequence";

const text = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

/** Optional fields: an empty value in the form is saved as null */
const emptyToNull = (value: unknown) => (value === "" ? null : value);

/** Fields the user types in the form */
export const basicDetailsSchema = z.object({
  fullName: text(100).min(1, "Full name is required"),
  designation: text(100).min(1, "Designation is required"),
  dateOfBirth: z.preprocess(
    emptyToNull,
    z.iso
      .date("Choose a date")
      .refine((date) => date >= "1900-01-01", "Choose a date after 1900")
      .refine(
        (date) => new Date(date) <= new Date(),
        "Date of birth can't be in the future",
      )
      .nullable(),
  ),
  genderId: z.preprocess(
    emptyToNull,
    z.coerce.number("Choose a gender").int().min(1).nullable(),
  ),
  address: text(300),
  about: text(2000),
  /** Small JPEG made by PhotoField; empty for no photo */
  photo: z
    .string()
    .max(400_000, "This photo is too large")
    .regex(/^(data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2})?$/, "Choose another photo"),
  sequence,
});

/** Data sent to POST /api/basic-details; id 0 creates, any other id updates */
export const saveBasicDetailsSchema = basicDetailsSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type BasicDetailsValues = z.infer<typeof basicDetailsSchema>;
export type SaveBasicDetailsValues = z.infer<typeof saveBasicDetailsSchema>;
export type BasicDetailsErrors = Partial<
  Record<keyof BasicDetailsValues, string[]>
>;
