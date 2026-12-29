import { z } from "zod";
import { sequence } from "@/validation/sequence";

/** Fields the user types in the form */
export const skillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Skill name is required")
    .max(100, "Use 100 characters or fewer"),
  groupId: z.coerce.number("Choose a group").int().min(1, "Choose a group"),
  // Optional: the empty choice in the form is saved as null.
  level: z.preprocess(
    (value) => (value === "" ? null : value),
    z.coerce.number().int().min(1).max(5).nullable(),
  ),
  years: z.coerce
    .number("Enter a number")
    .int("Use a whole number")
    .min(0, "Use 0 or more")
    .max(60, "Use 60 or fewer"),
  description: z.string().trim().max(500, "Use 500 characters or fewer"),
  sequence,
});

/** Data sent to POST /api/skills; id 0 creates, any other id updates */
export const saveSkillSchema = skillSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type SkillValues = z.infer<typeof skillSchema>;
export type SaveSkillValues = z.infer<typeof saveSkillSchema>;
export type SkillErrors = Partial<Record<keyof SkillValues, string[]>>;
