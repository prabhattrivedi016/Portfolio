import { deleteSession, getSession } from "@/lib/session";
import { logoutUser } from "@/services/auth-service";

export async function POST() {
  const session = await getSession();
  if (session) {
    try {
      await logoutUser(session.loginUserId, session.sessionId);
    } catch (error) {
      // Still log out in the browser if the database is unavailable.
      console.error("Saving the logout failed:", error);
    }
  }
  await deleteSession();
  return Response.json({ success: true });
}
