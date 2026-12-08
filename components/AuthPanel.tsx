/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description
 *  The AuthPanel displays the Login and SignUp forms card based on 
 *  the current state of whether they're trying to sign up or log in.
 *  Includes a button to switch between the two options
 */
"use client";

import { useState } from "react";
import LoginForm  from "@/components/LoginForm";
import SignUpForm from "@/components/SignUpForm";

const AuthPanel = () => {
  // Used to manage whether the user is signing in or signing up and know what to display
  const [isSignIn, setIsSignIn] = useState(true);
  // Changes the isSignIn when ran
  const handleSwap = () => {
    setIsSignIn(!isSignIn);
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <div className="w-full max-w-sm p-4 pb-8 rounded-lg shadow-sm border border-gray-200">
        {isSignIn ? <LoginForm /> : <SignUpForm />}
        <div className="w-full max-w-sm px-8">
          <button onClick={handleSwap} className="w-full rounded-lg border border-slate-400 hover:bg-slate-200 px-4 py-2 font-semibold transition cursor-pointer">
                {isSignIn ? "Don't have an account?" : "Already have an account?"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthPanel;