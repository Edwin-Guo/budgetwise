
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise registration page.
 * It accepts the user's name, email, and password.
 * It validates password length and matching passwords.
 * It provides feedback before backend authentication is implemented.
 * It renders a responsive registration form using shadcn components.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { Wallet, ArrowLeft, Eye, EyeOff } from "lucide-react";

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

export default function RegisterPage() {
  // Registration form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Validate registration information
  function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setMessage(
      "Registration will be available once the backend is connected."
    );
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

        {/* Registration card */}
        <Card className="bg-white shadow-lg">

          <CardHeader className="text-center">

            <CardTitle className="text-2xl">
              Create your account
            </CardTitle>

            <CardDescription>
              Start your journey toward better financial habits.
            </CardDescription>

          </CardHeader>

          <CardContent>

            <form
              onSubmit={handleRegister}
              className="space-y-5"
            >

              {/* Full name */}
              <div className="space-y-2">

                <Label htmlFor="fullName">
                  Full name
                </Label>

                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />

              </div>

              {/* Email address */}
              <div className="space-y-2">

                <Label htmlFor="email">
                  Email address
                </Label>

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

              {/* Password */}
              <div className="space-y-2">

                <Label htmlFor="password">
                  Password
                </Label>

                <div className="relative">

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="pr-10"
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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

                <p className="text-xs text-muted-foreground">
                  Must contain at least 8 characters.
                </p>

              </div>

              {/* Confirm password */}
              <div className="space-y-2">

                <Label htmlFor="confirmPassword">
                  Confirm password
                </Label>

                <div className="relative">

                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    autoComplete="new-password"
                    className="pr-10"
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                </div>

              </div>

              {/* Validation feedback */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className="rounded-lg bg-emerald-50 p-3 text-sm text-primary"
                >
                  {message}
                </p>
              )}

              {/* Registration button */}
              <Button type="submit" className="w-full">
                Create Account
              </Button>

            </form>

            {/* Login link */}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}

              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Log in
              </Link>

            </p>

          </CardContent>

        </Card>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-muted-foreground">
          © 2026 BudgetWise · Team Sea
        </p>

      </div>

    </main>
  );
}
