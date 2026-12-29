import { connection } from "next/server";
import { portfolioUserId } from "@/config/portfolio";
import { getPhoto } from "@/services/portfolio-service";

/** Photo on the public portfolio. Its address changes with the photo, so browsers can keep it. */
export async function GET() {
  await connection();
  const photo = await getPhoto(portfolioUserId);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(Buffer.from(photo.split(",")[1], "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" },
  });
}
