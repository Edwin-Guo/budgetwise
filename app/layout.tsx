
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Defines the root layout for BudgetWise.
 * It receives page components as children.
 * It configures the global font, metadata, tooltip provider, and login session provider.
 * It applies consistent styling across the application.
 * It renders the shared HTML structure for all pages.
 */

import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import AuthProvider from "@/components/AuthProvider";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "BudgetWise",
  description: "Personal Finance & Budget Tracker",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
