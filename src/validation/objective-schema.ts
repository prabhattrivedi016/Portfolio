import { z } from "zod";
import { sequence } from "@/validation/sequence";

/** Fields the user types in the form */
export const objectiveSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(100, "Use 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(1, "Objective is required")
    .max(2000, "Use 2000 characters or fewer"),
  sequence,
});

/** Data sent to POST /api/objective; id 0 creates, any other id updates */
export const saveObjectiveSchema = objectiveSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type ObjectiveValues = z.infer<typeof objectiveSchema>;
export type SaveObjectiveValues = z.infer<typeof saveObjectiveSchema>;
export type ObjectiveErrors = Partial<Record<keyof ObjectiveValues, string[]>>;
