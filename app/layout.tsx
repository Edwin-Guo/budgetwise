import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Budgetwise",
  description: "Personal Finance & Budget Tracker",
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body className="bg-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
};

export default RootLayout;