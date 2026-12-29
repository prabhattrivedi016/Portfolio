import { createSession } from "@/lib/session";
import { loginUser, saveSessionExpiry } from "@/services/auth-service";
import { loginSchema } from "@/validation/login-schema";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Enter your username and password");

  try {
    const login = await loginUser(parsed.data.username, parsed.data.password);
    if (!login.success) return fail(401, login.message);

    const session = await createSession({
      userId: login.user.userId,
      username: login.user.userName,
      sessionId: login.sessionId,
    });
    await saveSessionExpiry(login.sessionId, session.expiresOn);

    return Response.json(
      {
        success: true,
        message: login.message,
        user: login.user,
        tokenType: "Bearer",
        accessToken: session.accessToken,
        accessTokenExpiresOn: session.expiresOn,
        refreshToken: login.refreshToken,
        refreshTokenExpiresOn: login.refreshTokenExpiresOn,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Login failed:", error);
    return fail(500, "Unable to log in right now. Please try again.");
  }
}
