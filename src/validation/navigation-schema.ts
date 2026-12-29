import { z } from "zod";
import { sequence } from "@/validation/sequence";

/** Fields the user types in the form */
export const navigationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Sub-menu name is required")
    .max(100, "Use 100 characters or fewer"),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .max(100, "Use 100 characters or fewer"),
  /** Shown on the portfolio */
  visible: z.boolean(),
  sequence,
});

/** Data sent to POST /api/navigation; id 0 creates, any other id updates */
export const saveNavigationSchema = navigationSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type NavigationValues = z.infer<typeof navigationSchema>;
export type SaveNavigationValues = z.infer<typeof saveNavigationSchema>;
export type NavigationErrors = Partial<Record<keyof NavigationValues, string[]>>;
