/*
 * Name: Edwin Guo
 * Date: November 30, 2026
 * Description
 *  This displays the account creation sign up form.
 *  Includes the email, password and a confirm password
 *  Checks the entries of the 3 fields with Zod to ensure valid input
 *  Attempts to signup the user with the provided entries
 */
"use client";
import { useState } from "react";
import { SignUpInput, signUpSchema } from "@/schemas/signUp";
import { supabase } from "@/lib/supabase";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
// Used for repetitive styling
const labelClass = "text-lg";
const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none";
const errorClass = "text-red-900";

const SignUpForm = () => {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<SignUpInput> ({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
  });
  
  const onSubmit = async ({email, password}: SignUpInput) => {
    setError(null);
    setNotice("");
    // Tries to signup the user using the provided email and password
    // Catches for any sign up errors that may be present as a result of the server
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      // Sets the error message that gets display on error
      if (error) {
        setError(error.message);
      } else if (!data.session) {
        // If there's no session information then it will tell the user to check the email for confirm
        setNotice("Check your email to confirm your account.");
      } else {
        // Moves the user back to the "/" when session there is a session and no errors
        router.push("/");
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again");
    }
  };

  return (
    // When submits runs the onSubmit method assuming provided input is valid
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm px-8 py-2">
      <div className="flex flex-col gap-6 mb-2">
          <h1 className="text-3xl font-bold text-slate-900">Create Account</h1> 
        {/* Input fields for the email, password and confirm password, along with displaying error messages */}
        <div>
          <label className={labelClass}>Email</label>
          <input type="email" {...register("email")} className={fieldClass}/>
          <p className={errorClass}>{errors.email?.message}</p>
        </div>
        <div>
          <label className={labelClass}>Password</label>
          <input type="password" {...register("password")} className={fieldClass}/>
          <p className={errorClass}>{errors.password?.message}</p>
        </div>
        <div>
          <label className={labelClass}>Confirm Password</label>
          <input type="password" {...register("confirmPassword")} className={fieldClass}/>
          <p className={errorClass}>{errors.confirmPassword?.message}</p>
        </div>
        {/* Displays any other errors or notices during signup */}
        {error && <p className={errorClass}>{error}</p>}
        {notice && <p>{notice}</p>}
        {/* Disabled sign up button to prevent multiple entries */}
        <button type="submit" className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 font-semibold text-white transition cursor-pointer" disabled={isSubmitting}>
          Sign Up
        </button>
      </div>
    </form>
  );
};

export default SignUpForm;