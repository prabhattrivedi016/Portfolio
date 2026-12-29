import { getSession } from "@/lib/session";
import { savePortfolioDesign } from "@/services/portfolio-design-service";
import { refreshPortfolio } from "@/services/portfolio-service";
import { savePortfolioDesignSchema } from "@/validation/portfolio-design-schema";

function fail(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

/** Changes the design of the portfolio on the home page. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Your session has ended. Please log in again.");

  const parsed = savePortfolioDesignSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return fail(400, "Choose a design");

  try {
    const result = await savePortfolioDesign(parsed.data.id, session);
    if (result.success) refreshPortfolio();
    return Response.json(result, { status: result.success ? 200 : 409 });
  } catch (error) {
    console.error("Saving the portfolio design failed:", error);
    return fail(500, "Unable to save right now. Please try again.");
  }
}
