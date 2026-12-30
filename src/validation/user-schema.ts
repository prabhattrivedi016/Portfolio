import { z } from "zod";

/** The columns are VARCHAR, which can't hold other alphabets */
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer`)
    .regex(/^[\s\x20-\xFF]*$/, "Use English letters");

const noSpaces = /^[\x21-\x7E]*$/;

const newPassword = z
  .string()
  .min(8, "Use 8 characters or more")
  .max(128, "Use 128 characters or fewer")
  .regex(noSpaces, "Use letters, numbers and symbols, without spaces");

/** Fields the user types in the form, for an existing user */
export const userSchema = z.object({
  username: text(50)
    .min(1, "Username is required")
    .regex(noSpaces, "Use letters, numbers and symbols, without spaces"),
  /** Empty keeps the password */
  password: z.union([z.literal(""), newPassword]).optional(),
  firstName: text(50).min(1, "First name is required"),
  middleName: text(50),
  lastName: text(50),
  gender: text(10),
  dateOfBirth: z.preprocess(
    (value) => (value === "" ? null : value),
    z.iso
      .date("Choose a date")
      .refine((date) => date >= "1900-01-01", "Choose a date after 1900")
      .refine(
        (date) => new Date(date) <= new Date(),
        "Date of birth can't be in the future",
      )
      .nullable(),
  ),
  contact: z.string().trim().regex(/^(\d{10})?$/, "Enter 10 digits"),
  email: z.union([z.literal(""), z.email("Enter a valid email").max(100, "Use 100 characters or fewer")]),
  address: text(100),
  github: text(70),
  linkedIn: text(70),
});

/** The same for a new user, who needs a password */
export const newUserSchema = userSchema.extend({ password: newPassword });

/** Data sent to POST /api/users; id 0 creates, any other id updates */
export const saveUserSchema = userSchema
  .extend({ id: z.int32().min(0), active: z.boolean() })
  .refine(({ id, password }) => id > 0 || password, "Password is required");

export type UserValues = z.infer<typeof userSchema>;
export type SaveUserValues = z.infer<typeof saveUserSchema>;
export type UserErrors = Partial<Record<keyof UserValues, string[]>>;
