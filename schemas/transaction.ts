import {z} from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"], {
    error: "Type must be income or expense.",
  }),

  amount: z
    .number({ error: "Enter an amount." })
    .min(0.01, { error: "Amount must be at least 0.01." })
    .max(1000000, { error: "Amount must be 1,000,000 or less." }),

  description: z
    .string()
    .max(100, { error: "Keep it under 100 characters." }),

  category_id: z
    .number({ error: "Pick a category." })
    .int({ error: "Pick a category." }),

  transaction_date: z
    .string()
    .min(10, { error: "Date must look like 2026-12-07." })
    .max(10, { error: "Date must look like 2026-12-07." }),
});

export type TransactionInput = z.infer<typeof transactionSchema>;