import { z } from "zod";
import { sequence } from "@/validation/sequence";

/** Fields the user types in the form */
export const contactSchema = z.object({
  typeId: z.coerce
    .number("Choose a contact type")
    .int()
    .min(1, "Choose a contact type"),
  value: z
    .string()
    .trim()
    .min(1, "Contact is required")
    .max(200, "Use 200 characters or fewer"),
  sequence,
});

/** Data sent to POST /api/contacts; id 0 creates, any other id updates */
export const saveContactSchema = contactSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type ContactValues = z.infer<typeof contactSchema>;
export type SaveContactValues = z.infer<typeof saveContactSchema>;
export type ContactErrors = Partial<Record<keyof ContactValues, string[]>>;
