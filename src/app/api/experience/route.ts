import { getSession } from "@/lib/session";
import { refreshPortfolio } from "@/services/portfolio-service";
import { saveExperience } from "@/services/experience-service";
import { saveExperienceSchema } from "@/validation/experience-schema";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

/** Creates (id = 0) or updates (id > 0) an experience row. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Your session has ended. Please log in again.");

  const parsed = saveExperienceSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return fail(400, "Check the experience details");

  try {
    const result = await saveExperience(parsed.data, session);
    if (result.success) refreshPortfolio();
    return Response.json(result, { status: result.success ? 200 : 409 });
  } catch (error) {
    console.error("Saving the experience failed:", error);
    return fail(500, "Unable to save right now. Please try again.");
  }
}
