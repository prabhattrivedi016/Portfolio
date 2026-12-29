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

/** Value of a month input, for example "2024-06" */
const month = z
  .string("Choose a month")
  .regex(/^(19|20)\d\d-(0[1-9]|1[0-2])$/, "Choose a month, like 2024-06");

const fields = z.object({
  jobTitle: requiredText("Job title", 100),
  company: requiredText("Company", 200),
  location: optionalText(100),
  startMonth: month,
  // Optional: an empty end month is saved as null.
  endMonth: z.preprocess(
    (value) => (value === "" ? null : value),
    month.nullable(),
  ),
  description: optionalText(1000),
  sequence,
});

const monthsInOrder = (values: {
  startMonth: string;
  endMonth: string | null;
}) => values.endMonth === null || values.endMonth >= values.startMonth;
const monthsError = {
  path: ["endMonth"],
  message: "End month can't be before start month",
};

/** Fields the user types in the form */
export const experienceSchema = fields.refine(monthsInOrder, monthsError);

/** Data sent to POST /api/experience; id 0 creates, any other id updates */
export const saveExperienceSchema = fields
  .extend({ id: z.int32().min(0), active: z.boolean() })
  .refine(monthsInOrder, monthsError);

export type ExperienceValues = z.infer<typeof experienceSchema>;
export type SaveExperienceValues = z.infer<typeof saveExperienceSchema>;
export type ExperienceErrors = Partial<Record<keyof ExperienceValues, string[]>>;
