import { getSession } from "@/lib/session";
import { refreshPortfolio } from "@/services/portfolio-service";
import { saveContact } from "@/services/contact-service";
import { saveContactSchema } from "@/validation/contact-schema";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

/** Creates (id = 0) or updates (id > 0) a contact. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Your session has ended. Please log in again.");

  const parsed = saveContactSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return fail(400, "Check the contact details");

  try {
    const result = await saveContact(parsed.data, session);
    if (result.success) refreshPortfolio();
    return Response.json(result, { status: result.success ? 200 : 409 });
  } catch (error) {
    console.error("Saving the contact failed:", error);
    return fail(500, "Unable to save right now. Please try again.");
  }
}
