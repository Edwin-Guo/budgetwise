
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays account settings for BudgetWise users.
 * It accepts personal information and password form inputs.
 * It validates user information and password requirements.
 * It provides temporary feedback for frontend testing.
 * It renders account settings using responsive shadcn components.
 */

"use client";

import { useState } from "react";
import {
  User,
  ShieldCheck,
  Settings,
  Save,
  Lock,
  CheckCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function SettingsPage() {
  // Temporary account information
  const [name, setName] = useState("Demo User");
  const [email, setEmail] = useState("demo@example.com");
  const [profileMessage, setProfileMessage] = useState("");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // Validate personal information
  function handleProfileSave(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setProfileMessage("Please complete all required fields.");
      return;
    }

    setProfileMessage(
      "Profile details validated. Database saving is not connected yet."
    );
  }

  // Validate password change request
  function handlePasswordChange(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "Your new password must be different."
      );
      return;
    }

    setPasswordMessage(
      "Password form validated. Password changes require Supabase authentication."
    );

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Settings
        </h1>

        <p className="mt-2 text-muted-foreground">
          Manage your account and personal preferences.
        </p>
      </div>

      {/* Personal information */}
      <Card className="bg-white">

        <CardHeader>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3">
              <User className="h-5 w-5 text-primary" />
            </div>

            <div>
              <CardTitle>Personal Information</CardTitle>

              <CardDescription>
                Update your account details.
              </CardDescription>
            </div>

          </div>

        </CardHeader>

        <CardContent className="space-y-6">

          {/* Profile overview */}
          <div className="flex items-center gap-4 rounded-xl border p-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-primary">
              {initials || "DU"}
            </div>

            <div className="min-w-0">

              <p className="text-lg font-semibold">
                {name || "Demo User"}
              </p>

              <p className="break-all text-sm text-muted-foreground">
                {email}
              </p>

              <Badge variant="secondary" className="mt-2">
                Personal Account
              </Badge>

            </div>

          </div>

          {/* Profile form */}
          <form
            onSubmit={handleProfileSave}
            className="space-y-5"
          >

            <div className="grid gap-5 md:grid-cols-2">

              <div className="space-y-2">

                <Label htmlFor="fullName">
                  Full name
                </Label>

                <Input
                  id="fullName"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setProfileMessage("");
                  }}
                  required
                />

              </div>

              <div className="space-y-2">

                <Label htmlFor="email">
                  Email address
                </Label>

                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setProfileMessage("");
                  }}
                  required
                />

              </div>

            </div>

            {profileMessage && (
              <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-primary">
                {profileMessage}
              </p>
            )}

            <Button type="submit" className="gap-2">
              <Save className="h-4 w-4" />
              Save Changes
            </Button>

          </form>

        </CardContent>

      </Card>

      {/* Application preferences */}
      <Card className="bg-white">

        <CardHeader>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3">
              <Settings className="h-5 w-5 text-primary" />
            </div>

            <div>

              <CardTitle>Preferences</CardTitle>

              <CardDescription>
                View your application preferences.
              </CardDescription>

            </div>

          </div>

        </CardHeader>

        <CardContent className="space-y-5">

          <div className="space-y-2">

            <Label htmlFor="currency">
              Currency
            </Label>

            <Input
              id="currency"
              value="Canadian Dollar (CAD)"
              readOnly
            />

            <p className="text-xs text-muted-foreground">
              BudgetWise currently displays financial amounts in CAD.
            </p>

          </div>

          <div className="space-y-2">

            <Label htmlFor="language">
              Language
            </Label>

            <Input
              id="language"
              value="English"
              readOnly
            />

          </div>

          <div className="space-y-2">

            <Label htmlFor="theme">
              Appearance
            </Label>

            <Input
              id="theme"
              value="Light"
              readOnly
            />

          </div>

        </CardContent>

      </Card>

      {/* Account security */}
      <Card className="bg-white">

        <CardHeader>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3">
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>

            <div>

              <CardTitle>Account Security</CardTitle>

              <CardDescription>
                Manage your account password.
              </CardDescription>

            </div>

          </div>

        </CardHeader>

        <CardContent>

          <form
            onSubmit={handlePasswordChange}
            className="space-y-5"
          >

            <div className="space-y-2">

              <Label htmlFor="currentPassword">
                Current password
              </Label>

              <Input
                id="currentPassword"
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                autoComplete="current-password"
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                required
              />

            </div>

            <div className="grid gap-5 md:grid-cols-2">

              <div className="space-y-2">

                <Label htmlFor="newPassword">
                  New password
                </Label>

                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  autoComplete="new-password"
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  required
                />

                <p className="text-xs text-muted-foreground">
                  At least 8 characters.
                </p>

              </div>

              <div className="space-y-2">

                <Label htmlFor="confirmPassword">
                  Confirm new password
                </Label>

                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  autoComplete="new-password"
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  required
                />

              </div>

            </div>

            {passwordError && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {passwordError}
              </p>
            )}

            {passwordMessage && (
              <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-primary">
                <CheckCircle className="h-4 w-4 shrink-0" />
                {passwordMessage}
              </p>
            )}

            <Button type="submit" className="gap-2">
              <Lock className="h-4 w-4" />
              Change Password
            </Button>

          </form>

        </CardContent>

      </Card>

      {/* Application information */}
      <Card className="bg-white">

        <CardHeader>

          <CardTitle>About BudgetWise</CardTitle>

          <CardDescription>
            Personal Finance & Budget Tracker
          </CardDescription>

        </CardHeader>

        <CardContent className="space-y-3 text-sm">

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Version
            </span>
            <span>1.0.0 (Development)</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Developed by
            </span>
            <span>Team Sea</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Project
            </span>
            <span>SAIT Web Development</span>
          </div>

        </CardContent>

      </Card>

      <p className="text-center text-xs text-muted-foreground">
        Account settings are currently in frontend demo mode.
        Actual changes require backend integration.
      </p>

    </div>
  );
}
