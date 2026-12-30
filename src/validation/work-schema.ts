import { z } from "zod";
import { sequence } from "@/validation/sequence";

const optionalText = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

const optionalLink = optionalText(300).regex(
  /^(https?:\/\/\S+)?$/i,
  "Start the link with https://",
);

export const MAX_WORK_IMAGES = 5;

/** Address of a saved picture, or a new JPEG made by ImagesField */
const image = z
  .string()
  .max(1_000_000, "An image is too large")
  .regex(
    /^(\/api\/work-image\?work=\d+&image=[\da-f]{12}|data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2})$/,
    "Choose another image",
  );

/** Fields the user types in the form */
export const workSchema = z.object({
  projectName: optionalText(100).min(1, "Project name is required"),
  role: optionalText(100),
  technologies: optionalText(300),
  liveUrl: optionalLink,
  codeUrl: optionalLink,
  description: optionalText(1000),
  images: z.array(image).max(MAX_WORK_IMAGES, `Add ${MAX_WORK_IMAGES} images or fewer`),
  sequence,
});

/** Data sent to POST /api/work; id 0 creates, any other id updates */
export const saveWorkSchema = workSchema.extend({
  id: z.int32().min(0),
  active: z.boolean(),
});

export type WorkValues = z.infer<typeof workSchema>;
export type SaveWorkValues = z.infer<typeof saveWorkSchema>;
export type WorkErrors = Partial<Record<keyof WorkValues, string[]>>;
