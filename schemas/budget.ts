import { z } from "zod";

export const budgetSchema = z.object({
  category_id: z
    .number({ error: "Pick a category." })
    .int({ error: "Pick a category." }),

  month: z
    .string()
    .min(10, { error: "Month must look like 2026-12-01." })
    .max(10, { error: "Month must look like 2026-12-01." }),

  limit_amount: z
    .number({ error: "Enter a spending limit." })
    .min(0.01, { error: "Limit must be at least 0.01." })
    .max(1000000, { error: "Limit must be 1,000,000 or less." }),
});

export type BudgetInput = z.infer<typeof budgetSchema>;