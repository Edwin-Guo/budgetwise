/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Keeps track of whether the visitor is logged in and shares it with every page.
 *  It listens to Supabase for session changes and loads the user's profile
 *  (name, role and status) from the profiles table after each change.
 *  Components read the result with useAuth(): session, profile, loading and signOut.
 *  Suspended accounts are signed out automatically.
 */
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: "user" | "admin";
  status: "active" | "suspended";
};

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Runs once: listen for log in, log out and token refresh events
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      // Wait until the next tick before calling Supabase from inside this callback
      setTimeout(() => loadProfile(newSession), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Loads the role and status for the logged in user
  const loadProfile = async (currentSession: Session | null) => {
    if (!currentSession) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, status")
      .eq("id", currentSession.user.id)
      .single();

    // A suspended user is logged out right away
    if (data && data.status === "suspended") {
      await supabase.auth.signOut();
      return;
    }
    setProfile(data as Profile | null);
    setLoading(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
