
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Provides the main BudgetWise sidebar navigation.
 * It receives the current pathname from the Next.js router.
 * It determines which navigation item is currently active.
 * It uses reusable shadcn sidebar components and Lucide icons.
 * It renders responsive navigation for financial management pages.
 * It shows the logged in user's name, an admin link for administrators, and a log out button.
 */

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  ChartPie,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

// Main navigation links
const navigation = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    title: "Budgets",
    url: "/budgets",
    icon: Wallet,
  },
  {
    title: "Savings Goals",
    url: "/savings",
    icon: Target,
  },
  {
    title: "Reports & Analytics",
    url: "/reports",
    icon: ChartPie,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const router = useRouter();
  const { profile, signOut } = useAuth();

  // Name and initials shown in the footer
  const displayName = profile?.full_name || profile?.email || "Account";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Log the user out and return to the login page
  async function handleLogout() {
    closeMobileMenu();
    await signOut();
    router.push("/login");
  }

  // Close mobile navigation after selecting a page
  function closeMobileMenu() {
    if (isMobile) {
      setOpenMobile(false);
    }
  }

  return (
    <Sidebar collapsible="offcanvas">

      {/* BudgetWise branding */}
      <SidebarHeader className="border-b p-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-3"
          onClick={closeMobileMenu}
        >
          <div className="rounded-xl bg-primary p-2.5 text-white">
            <Wallet className="h-6 w-6" />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Budget<span className="text-primary">Wise</span>
            </h2>

            <p className="text-xs text-muted-foreground">
              Personal Finance Tracker
            </p>
          </div>
        </Link>
      </SidebarHeader>

      {/* Main navigation */}
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>

          <SidebarGroupLabel>
            MANAGEMENT
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="gap-2">

              {(profile?.role === "admin"
                ? [...navigation, { title: "Admin Portal", url: "/admin", icon: ShieldCheck }]
                : navigation
              ).map((item) => {
                const active =
                  pathname === item.url ||
                  pathname.startsWith(`${item.url}/`);

                return (
                  <SidebarMenuItem key={item.title}>

                    <Link
                      href={item.url}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                        active
                          ? "bg-emerald-100 text-primary"
                          : "text-muted-foreground hover:bg-emerald-50 hover:text-primary"
                      }`}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />

                      <span>{item.title}</span>
                    </Link>

                  </SidebarMenuItem>
                );
              })}

            </SidebarMenu>
          </SidebarGroupContent>

        </SidebarGroup>

        {/* Financial reminder */}
        <div className="mx-2 mt-6 rounded-xl bg-emerald-50 p-4">

          <PiggyBank className="mb-3 h-6 w-6 text-primary" />

          <h3 className="text-sm font-semibold text-primary">
            Build better habits
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Small savings today can make a big difference tomorrow.
          </p>

        </div>

      </SidebarContent>

      {/* Logged in user and log out */}
      <SidebarFooter className="border-t p-4">

        <div className="flex items-center gap-3 rounded-lg p-2">

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-semibold text-primary">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {displayName}
            </p>

            <p className="text-xs text-muted-foreground">
              Personal Account
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-5 w-5" />
          Log out
        </button>

      </SidebarFooter>

    </Sidebar>
  );
}
