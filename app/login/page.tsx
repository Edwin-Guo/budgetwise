
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise login interface.
 * It accepts the user's email address and password.
 * It validates the fields with zod and React Hook Form before submitting.
 * It signs the user in with Supabase Auth and redirects by role
 * (administrators go to /admin, everyone else to /dashboard).
 * It displays a responsive login form using shadcn components.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { supabase } from "@/lib/supabase";
import { LoginInput, loginSchema } from "@/schemas/login";
import {
  Wallet,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  // Form state and zod validation
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  // Sign in with Supabase, then send the user to the right page for their role
  const handleLogin = async ({ email, password }: LoginInput) => {
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) {
        setMessage("Please check your email and password.");
        return;
      }

      // Role and status are stored in the profiles table
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", data.user.id)
        .single();

      if (profile?.status === "suspended") {
        await supabase.auth.signOut();
        setMessage("This account has been suspended.");
        return;
      }
      router.push(profile?.role === "admin" ? "/admin" : "/dashboard");
    } catch {
      setMessage("Could not reach the server. Check your connection and try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">

      <div className="w-full max-w-md">

        {/* Back to homepage */}
        <Link
          href="/"
          className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        {/* BudgetWise branding */}
        <div className="mb-8 flex justify-center">
          <Link href="/" className="flex items-center gap-3">

            <div className="rounded-xl bg-primary p-3 text-white">
              <Wallet className="h-7 w-7" />
            </div>

            <span className="text-2xl font-bold">
              Budget<span className="text-primary">Wise</span>
            </span>

          </Link>
        </div>

        {/* Login card */}
        <Card className="bg-white shadow-lg">

          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              Welcome back
            </CardTitle>

            <CardDescription>
              Log in to manage your personal finances.
            </CardDescription>
          </CardHeader>

          <CardContent>

            <form onSubmit={handleSubmit(handleLogin)} noValidate className="space-y-5">

              {/* Email field */}
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    {...register("password")}
                    autoComplete="current-password"
                    className="pr-10"
                    aria-invalid={!!errors.password}
                  />

                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                </div>
              </div>

              {errors.password && (
                <p className="-mt-3 text-sm text-red-600">{errors.password.message}</p>
              )}

              {/* Login button */}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log in"}
              </Button>

              {/* Sign in feedback */}
              {message && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {message}
                </p>
              )}

            </form>

            {/* Registration link */}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Sign up
              </Link>
            </p>

          </CardContent>

        </Card>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          © 2026 BudgetWise · Team Sea
        </p>

      </div>

    </main>
  );
}
