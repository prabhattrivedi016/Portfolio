import { z } from "zod";

/** Data sent to POST /api/portfolio-design */
export const savePortfolioDesignSchema = z.object({ id: z.int32().min(1) });
