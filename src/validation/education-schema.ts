import { z } from "zod";
import { sequence } from "@/validation/sequence";

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `Use ${max} characters or fewer`);

const optionalText = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

const yearMessage = "Enter a year from 1950 to 2100";
const year = z.coerce
  .number(yearMessage)
  .int(yearMessage)
  .min(1950, yearMessage)
  .max(2100, yearMessage);

const fields = z.object({
  degree: requiredText("Degree", 100),
  fieldOfStudy: optionalText(100),
  institution: requiredText("Institution", 200),
  startYear: year,
  // Optional: an empty end year is saved as null.
  endYear: z.preprocess(
    (value) => (value === "" ? null : value),
    year.nullable(),
  ),
  grade: optionalText(50),
  sequence,
});

const yearsInOrder = (values: { startYear: number; endYear: number | null }) =>
  values.endYear === null || values.endYear >= values.startYear;
const yearsError = {
  path: ["endYear"],
  message: "End year can't be before start year",
};

/** Fields the user types in the form */
export const educationSchema = fields.refine(yearsInOrder, yearsError);

/** Data sent to POST /api/education; id 0 creates, any other id updates */
export const saveEducationSchema = fields
  .extend({ id: z.int32().min(0), active: z.boolean() })
  .refine(yearsInOrder, yearsError);

export type EducationValues = z.infer<typeof educationSchema>;
export type SaveEducationValues = z.infer<typeof saveEducationSchema>;
export type EducationErrors = Partial<Record<keyof EducationValues, string[]>>;
