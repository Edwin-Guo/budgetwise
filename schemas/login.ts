/**
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Zod schema used by the log in form.
 *  It takes an email and a password and makes sure both are filled in.
 *  The inferred LoginInput type is shared with React Hook Form.
 */
import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email.").trim(),
  password: z.string().min(1, "Enter your password."),
});

export type LoginInput = z.infer<typeof loginSchema>;
