"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { User, Settings, ShieldCheck, Save, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the logged-in user's information
  useEffect(() => {
    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        setError("Unable to load your account. Please log in again.");
        setLoading(false);
        return;
      }

      setName(
        data.user.user_metadata.full_name ||
        data.user.user_metadata.name || ""
      );

      setEmail(data.user.email || "");
      setSavedEmail(data.user.email || "");
      setLoading(false);
    }

    loadUser();
  }, []);

  // Save profile information
  async function handleProfileSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileMessage("");

    if (!name.trim() || !email.trim()) {
      setProfileMessage("Please complete all fields.");
      return;
    }

    setSaving(true);

    const emailChanged = email.trim() !== savedEmail;

    const { data, error } = await supabase.auth.updateUser({
      data: { full_name: name.trim() },
      ...(emailChanged ? { email: email.trim() } : {}),
    });

    setSaving(false);

    if (error) {
      setProfileMessage(error.message);
      return;
    }

    setName(name.trim());
    setSavedEmail(data.user?.email || savedEmail);

    setProfileMessage(
      emailChanged && data.user?.email !== email.trim()
        ? "Profile saved. Check your email to confirm the email change."
        : "Profile updated successfully."
    );
  }

  // Verify the current password before changing it
  async function handlePasswordChange(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordMessage("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage("Passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordMessage("Choose a different password.");
      return;
    }

    setSaving(true);

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: savedEmail,
        password: currentPassword,
      });

    if (loginError) {
      setPasswordMessage("Unable to verify your current password.");
      setSaving(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setSaving(false);

    if (error) {
      setPasswordMessage(error.message);
      return;
    }

    setPasswordMessage("Password changed successfully.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  const initials = name.trim().split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  if (loading) return <p>Loading settings...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and personal preferences.
        </p>
      </div>

      {/* Personal information */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Personal Information
          </CardTitle>
          <CardDescription>Update your account details.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex items-center gap-4 rounded-xl border p-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-primary">
              {initials || "U"}
            </div>
            <div>
              <p className="font-semibold">{name || "User"}</p>
              <p className="text-sm text-muted-foreground">{savedEmail}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name}
                  onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            {profileMessage && (
              <p role="status" className="rounded-lg bg-gray-50 p-3 text-sm">
                {profileMessage}
              </p>
            )}

            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Application preferences */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Preferences
          </CardTitle>
          <CardDescription>View your application preferences.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Label>Currency</Label>
          <Input value="Canadian Dollar (CAD)" readOnly />

          <Label>Language</Label>
          <Input value="English" readOnly />

          <Label>Appearance</Label>
          <Input value="Light" readOnly />
        </CardContent>
      </Card>

      {/* Account security */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Account Security
          </CardTitle>
          <CardDescription>Manage your account password.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Label htmlFor="currentPassword">Current password</Label>
            <Input id="currentPassword" type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)} required />

            <Label htmlFor="newPassword">New password</Label>
            <Input id="newPassword" type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)} required />

            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input id="confirmPassword" type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)} required />

            {passwordMessage && (
              <p role="status" className="rounded-lg bg-gray-50 p-3 text-sm">
                {passwordMessage}
              </p>
            )}

            <Button type="submit" disabled={saving}>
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
          <CardDescription>Personal Finance & Budget Tracker</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 text-sm">
          <p>Version: 1.0.0 (Development)</p>
          <p>Developed by: Team Sea</p>
          <p>Project: SAIT Web Development</p>
        </CardContent>
      </Card>
    </div>
  );
}