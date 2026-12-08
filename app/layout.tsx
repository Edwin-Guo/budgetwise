import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import AuthProvider from "@/components/AuthProvider";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Budgetwise",
  description: "Personal Finance & Budget Tracker",
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <AuthProvider>
      <body className="bg-slate-100 min-h-screen">
        {children}
      </body>
      </AuthProvider>
    </html>
  );
};

export default RootLayout;