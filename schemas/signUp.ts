/**
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Schema used for the sign up form
 *  Takes in a email, password, and confirm password.
 *  Ensures that there is valid input data for all 3.
 *  Also checks to make sure the password and confirmPassword match
 */
import z from "zod";

export const signUpSchema = z.object({
  email: z.email("Please enter a valid email").trim(),
  password: z.string().min(8, "Password should be at least 8 characters."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine((data) => data.password === data.confirmPassword, {
  error: "Passwords don't match.",
  path: ["confirmPassword"],
});

export type SignUpInput = z.infer<typeof signUpSchema>;