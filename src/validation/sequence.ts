import { z } from "zod";

/** Position in the list; saving moves the other rows to make room */
export const sequence = z.coerce
  .number("Enter a number")
  .int("Use a whole number")
  .min(1, "Use 1 or more")
  .max(9999, "Use 9999 or less");

/** Data sent by drag and drop: the id of every row, in the new order */
export const saveSequenceSchema = z.object({
  ids: z
    .array(z.int32().min(1))
    .min(1)
    .max(1000)
    .refine((ids) => new Set(ids).size === ids.length),
});
