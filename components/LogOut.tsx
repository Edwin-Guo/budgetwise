/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description
 *  The button designed for the navbar that will sign out
 *  the user from the site. Puts them back on the base movie site
 */
"use client";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { AuthContext }  from "./AuthProvider";


const Logout = () => {
  const { session } = useContext(AuthContext);
  const router = useRouter();
  // Attempts to sign out the user from the site
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error(error.message);
      return;
    }
    router.push("/");
  }
  // Changes the button based on whether or not a session is active
  if (session) {
    return (
      <button onClick={handleLogout} className="bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-lg transition cursor-pointer">
        Logout
      </button>
    )
  }
  return (
    <Link href="/login" className="bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-lg transition cursor-pointer">
      Login
    </Link>
  )
}

export default Logout;