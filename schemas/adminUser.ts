/**
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Zod schema used by the admin API when an administrator changes an account.
 *  It accepts a single field, status, which must be "active" or "suspended".
 *  Anything else is rejected before the database is touched.
 */
import { z } from "zod";

export const accountStatusSchema = z.object({
  status: z.enum(["active", "suspended"], {
    error: "Status must be active or suspended.",
  }),
});

export type AccountStatusInput = z.infer<typeof accountStatusSchema>;
