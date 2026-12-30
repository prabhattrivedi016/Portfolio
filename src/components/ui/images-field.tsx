"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { LuPlus, LuX } from "react-icons/lu";
import { MAX_WORK_IMAGES } from "@/validation/work-schema";

/** Longest side of a saved picture, in pixels */
const SIZE = 1200;

/** Makes a small JPEG of the whole picture. */
async function toSmallJpeg(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, SIZE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // behind transparent pictures
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

/**
 * Add or remove pictures. A form gets them as a JSON list in the text field `name`. With
 * `onChange` every change is saved at once; it returns an error message, or undefined once saved.
 */
export function ImagesField({
  name,
  defaultValue = [],
  error,
  onChange,
}: {
  name?: string;
  defaultValue?: string[];
  error?: string;
  onChange?: (images: string[]) => Promise<string | undefined>;
}) {
  const [images, setImages] = useState(defaultValue);
  const [fileError, setFileError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const message = fileError || error;

  async function change(next: string[], note = "") {
    setImages(next);
    setFileError(note);
    const failed = await onChange?.(next);
    if (!failed) return;
    setImages(images);
    setFileError(failed);
  }

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = ""; // the same file can be chosen again
    if (!files.length) return;
    const free = MAX_WORK_IMAGES - images.length;
    setIsBusy(true);
    try {
      const added = await Promise.all(files.slice(0, free).map(toSmallJpeg));
      await change(
        [...new Set([...images, ...added])],
        files.length > free ? `Only ${MAX_WORK_IMAGES} images fit; the rest were left out.` : "",
      );
    } catch {
      setFileError("A file can't be opened. Choose JPG, PNG or WebP pictures.");
    }
    setIsBusy(false);
  }

  return (
    <div role="group" aria-label="Images">
      <p className="mb-2 text-sm font-medium text-zinc-800">
        Images ({images.length} of {MAX_WORK_IMAGES})
      </p>
      <ul className="grid grid-cols-3 gap-2">
        {images.map((image, index) => (
          <li key={image} className="relative aspect-4/3 rounded-lg border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element -- small, made in the browser */}
            <img src={image} alt={`Image ${index + 1}`} className="size-full rounded-lg object-contain" />
            <button
              type="button"
              aria-label={`Remove image ${index + 1}`}
              disabled={isBusy}
              onClick={async () => {
                setIsBusy(true);
                await change(images.filter((other) => other !== image));
                setIsBusy(false);
              }}
              className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full bg-slate-900/80 text-white hover:bg-red-600"
            >
              <LuX aria-hidden="true" className="size-4" />
            </button>
          </li>
        ))}
        {images.length < MAX_WORK_IMAGES && (
          <li>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => input.current?.click()}
              className="grid aspect-4/3 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-slate-300 text-sm font-semibold text-[#0b5394] hover:bg-[#eff6ff]"
            >
              <span className="grid place-items-center">
                <LuPlus aria-hidden="true" className="size-5" />
                {isBusy ? "Saving..." : "Upload"}
              </span>
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={handleChange} />
      {name && <input type="hidden" name={name} value={JSON.stringify(images)} />}
      {message && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
