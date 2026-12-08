/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description
 *  This displays the login form to the user.
 *  Consists of a form that asks the user for their email and password.
 *  Checks the entry fields with Zod to ensure valid input is provided,
 *  then checks with supabase on whether the input is an account
 *  provides a message to indicate the status.
 *  Redirects back to the "/" on succesful login
 */
"use client";
import { useState } from "react";
import { LoginInput, loginSchema } from "@/schemas/login";
import { supabase } from "@/lib/supabase";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
// Used for repetitive styling
const labelClass = "text-lg";
const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none";
const errorClass = "text-red-900";

const LoginForm = () => {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<LoginInput> ({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onSubmit",
  });
  
  const onSubmit = async ({email, password}: LoginInput) => {
    setError(null);
    // Tries to SignIn using supabase authentication, catches and displays server connection issues
    try {
      // Tries to make a sign in using the provided email and password from user
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });
      // Displays and error message if present
      if (error) {
        setError("Please check your email and password.");
        return;
      }
      // Redirects user back to "/" when there are no issues on signing in
      router.push("/");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    }
  };
  
  return (
    // When submits runs the onSubmit method assuming provided input is valid
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm px-8 py-2">
      <div className="flex flex-col gap-6 mb-2">
          <h1 className="text-3xl font-bold text-slate-900">Sign In</h1> 
        {/* Input boxes for the email and password fields, along with displaying error messages */}
        <div>
          <label className={labelClass}>Email</label>
          <input type="email" {...register("email")} className={fieldClass} />
          <p className={errorClass}>{errors.email?.message}</p>
        </div>
        <div>
          <label className={labelClass}>Password</label>
          <input type="password" {...register("password")} className={fieldClass}/>
          <p className={errorClass}>{errors.password?.message}</p>
        </div>
        {error && <p className={errorClass}>{error}</p>}
        {/* Submit button on the form that disables more entries while it's submitting*/}
        <button type="submit" className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 font-semibold text-white transition cursor-pointer" disabled={isSubmitting}>
          Log In
        </button>
      </div>
    </form>
  );
};

export default LoginForm;