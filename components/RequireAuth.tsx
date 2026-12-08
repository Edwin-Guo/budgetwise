/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Wraps pages that only logged in users may see.
 *  While the session is loading it shows a short message.
 *  Visitors without a session are sent to /login.
 *  When adminOnly is set, logged in users who are not administrators go to /dashboard.
 *  The API routes check access again on the server, so this only controls what the browser shows.
 */
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

type RequireAuthProps = {
  children: React.ReactNode;
  adminOnly?: boolean;
};

const RequireAuth = ({ children, adminOnly = false }: RequireAuthProps) => {
  const { session, profile, loading } = useAuth();
  const router = useRouter();

  const isAllowed = !!session && !!profile && (!adminOnly || profile.role === "admin");

  // Redirect once we know the answer
  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace("/login");
    } else if (adminOnly && profile?.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [loading, session, profile, adminOnly, router]);

  if (!isAllowed) {
    return (
      <p className="p-8 text-center text-sm text-muted-foreground" role="status">
        Checking your access...
      </p>
    );
  }
  return <>{children}</>;
};

export default RequireAuth;
