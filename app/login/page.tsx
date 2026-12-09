
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise login interface.
 * It accepts the user's email address and password.
 * It validates required fields before submitting the form.
 * It provides temporary feedback while authentication is unavailable.
 * It displays a responsive login form using shadcn components.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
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
  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  // Temporary frontend submission handler
  // Log in using Supabase
async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setMessage("");

  const { error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    setMessage(error.message);
    return;
  }

  router.push("/dashboard");
}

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

            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email field */}
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="pr-10"
                    required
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

              {/* Login button */}
              <Button type="submit" className="w-full">
                Log in
              </Button>

              {/* Temporary feedback */}
              {message && (
                <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-primary">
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
