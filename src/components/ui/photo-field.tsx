"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Button from "@/components/ui/button";
import { UserPhoto } from "@/components/ui/user-photo";

const SIZE = 480;

/** Cuts the middle square out of the picture and makes it a small JPEG. */
async function toSmallJpeg(file: File) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // behind transparent pictures
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** Choose, change or remove a photo. The form gets it as the text field `name`. */
export function PhotoField({
  name,
  defaultValue = "",
  error,
}: {
  name: string;
  defaultValue?: string;
  error?: string;
}) {
  const [photo, setPhoto] = useState(defaultValue);
  const [fileError, setFileError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const message = fileError || error;

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { files } = event.target;
    const file = files?.[0];
    event.target.value = ""; // the same file can be chosen again
    if (!file) return;
    try {
      setPhoto(await toSmallJpeg(file));
      setFileError("");
    } catch {
      setFileError("This file can't be opened. Choose a JPG, PNG or WebP picture.");
    }
  }

  return (
    <div role="group" aria-label="Photo">
      <div className="flex items-center gap-4">
        <UserPhoto photo={photo} name="you" className="size-20 bg-[#e0ecf8] text-[#0b5394]" />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="text-sm" onClick={() => input.current?.click()}>
            {photo ? "Change Photo" : "Add Photo"}
          </Button>
          {photo && (
            <Button variant="secondary" className="text-sm" onClick={() => setPhoto("")}>
              Remove
            </Button>
          )}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={handleChange} />
      <input type="hidden" name={name} value={photo} />
      {message && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
