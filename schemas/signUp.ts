/**
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Zod schema used by the sign up form.
 *  It takes a full name, an email, a password and a confirmation password.
 *  It checks the name is not empty, the email is valid and the password has 8 characters.
 *  It also checks that the password and the confirmation match.
 */
import { z } from "zod";

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(1, "Please enter your full name."),
    email: z.email("Please enter a valid email.").trim(),
    password: z.string().min(8, "Password must contain at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
