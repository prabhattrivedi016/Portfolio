import { portfolioUserId } from "@/config/portfolio";
import { getSession } from "@/lib/session";
import { getWorkImage } from "@/services/work-service";

/**
 * One picture of a project: for everyone when it is on the public portfolio, otherwise only
 * in the admin panel. Its address changes with the picture, so browsers can keep it.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const workId = Number(searchParams.get("work"));
  const imageId = searchParams.get("image") ?? "";
  if (!(workId > 0 && workId === (workId | 0)) || !/^[\da-f]{12}$/.test(imageId)) {
    return new Response(null, { status: 404 });
  }

  const userId = (await getSession())?.userId;
  const image =
    (await getWorkImage(portfolioUserId, workId, imageId)) ??
    (userId && (await getWorkImage(userId, workId, imageId)));
  if (!image) return new Response(null, { status: 404 });
  return new Response(Buffer.from(image.split(",")[1], "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
