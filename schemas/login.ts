/**
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Schema used for the log in form
 *  Takes in a email and password, ensures input of both
 */
import z from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email").trim(),
  password: z.string().min(1, "Enter a password."),
})

export type LoginInput = z.infer<typeof loginSchema>;