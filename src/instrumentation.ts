// Runs once when the server starts.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getDb } = await import("@/lib/db");
    const { closeExpiredSessions } = await import("@/services/auth-service");

    const checkExpiredSessions = () =>
      closeExpiredSessions().catch((error) =>
        console.error("Closing expired sessions failed:", error.message),
      );

    getDb()
      .then((db) => db.query("SELECT 1"))
      .then(() => {
        console.log("Database connected successfully");
        return checkExpiredSessions();
      })
      .catch((error) =>
        console.error("Database connection failed:", error.message),
      );

    setInterval(checkExpiredSessions, 60_000);
  }
}
