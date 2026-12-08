import { z } from "zod";

export const savingsGoalSchema = z.object({
  name: z
    .string()
    .min(2, { error: "Name needs at least 2 characters." })
    .max(60, { error: "Keep the name under 60 characters." }),

  target_amount: z
    .number({ error: "Enter a target amount." })
    .min(0.01, { error: "Target must be at least 0.01." })
    .max(1000000, { error: "Target must be 1,000,000 or less." }),

  current_amount: z
    .number({ error: "Enter the amount saved so far." })
    .min(0, { error: "Saved amount cannot be negative." })
    .max(1000000, { error: "Saved amount must be 1,000,000 or less." }),

  target_date: z
    .string()
    .min(10, { error: "Date must look like 2026-12-31." })
    .max(10, { error: "Date must look like 2026-12-31." }),
});

export const progressSchema = z.object({
  current_amount: z
    .number({ error: "Enter the amount saved so far." })
    .min(0, { error: "Saved amount cannot be negative." })
    .max(1000000, { error: "Saved amount must be 1,000,000 or less." }),
});

export type SavingsGoalInput = z.infer<typeof savingsGoalSchema>;