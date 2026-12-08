import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(2, { error: "Name needs at least 2 characters." })
    .max(30, { error: "Keep the name under 30 characters." }),

  type: z.enum(["income", "expense"], {
    error: "Type must be income or expense.",
  }),
});

export type CategoryInput = z.infer<typeof categorySchema>;