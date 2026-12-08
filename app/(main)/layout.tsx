
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Defines the shared BudgetWise application layout.
 * It receives financial management pages as children.
 * It manages sidebar visibility using the shadcn sidebar provider.
 * It displays a shared header and responsive navigation controls.
 * It renders each page inside the main application content area.
 * It requires a logged in user, and sends visitors to the login page.
 */

import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import RequireAuth from "@/components/RequireAuth";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
    <SidebarProvider>

      {/* Shared application sidebar */}
      <AppSidebar />

      <SidebarInset className="min-w-0 bg-background">

        {/* Application header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-white px-4 md:px-6">

          <div className="flex items-center gap-3">

            <SidebarTrigger />

            <Separator
              orientation="vertical"
              className="h-6"
            />

            <span className="text-sm font-medium">
              Personal Finance
            </span>

          </div>

          <Badge variant="secondary">
            Personal Account
          </Badge>

        </header>

        {/* Current page content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>

      </SidebarInset>

    </SidebarProvider>
    </RequireAuth>
  );
}
