import { adminUserId } from "@/config/site";
import { getSession } from "@/lib/session";
import { saveUser } from "@/services/user-service";
import { saveUserSchema } from "@/validation/user-schema";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

/** Creates (id = 0) or updates (id > 0) a user. Only for the admin. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Your session has ended. Please log in again.");
  if (session.loginUserId !== adminUserId) return fail(403, "Only the admin can change users");

  const parsed = saveUserSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return fail(400, "Check the user details");

  try {
    const result = await saveUser(parsed.data, {
      ...session,
      userId: session.loginUserId,
    });
    return Response.json(result, { status: result.success ? 200 : 409 });
  } catch (error) {
    console.error("Saving the user failed:", error);
    return fail(500, "Unable to save right now. Please try again.");
  }
}
