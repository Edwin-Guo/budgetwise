/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description
 *  Keeps track of whether the user is logged in
 *  sharing the information with the rest of the site.
 *  Getting the current session from supabase.
 */
"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthContextValue = { session: Session | null };

export const AuthContext = createContext<AuthContextValue>({ session: null });

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
    })
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;