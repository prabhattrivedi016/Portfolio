import { getSession } from "@/lib/session";
import { saveNavigationSequence } from "@/services/navigation-service";
import { refreshPortfolio } from "@/services/portfolio-service";
import { saveSequenceSchema } from "@/validation/sequence";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

/** Saves the order of all sub-menus. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Your session has ended. Please log in again.");

  const parsed = saveSequenceSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return fail(400, "Check the sequence");

  try {
    const result = await saveNavigationSequence(parsed.data.ids, session.userId);
    if (result.success) refreshPortfolio();
    return Response.json(result, { status: result.success ? 200 : 409 });
  } catch (error) {
    console.error("Saving the sequence failed:", error);
    return fail(500, "Unable to save right now. Please try again.");
  }
}
