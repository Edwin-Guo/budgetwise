
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise public landing page.
 * It introduces the application's personal finance features.
 * It processes navigation through login and registration links.
 * It uses reusable shadcn components and responsive Tailwind styling.
 * It outputs a user-friendly introduction to the application.
 */

import Link from "next/link";
import {
  Wallet,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ChartPie,
  Target,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Main application features
const features = [
  {
    title: "Track Your Expenses",
    description:
      "Keep track of your income and expenses in one organized place.",
    icon: Wallet,
  },
  {
    title: "Manage Your Budgets",
    description:
      "Set monthly spending limits and stay on top of your finances.",
    icon: Target,
  },
  {
    title: "Reach Your Savings Goals",
    description:
      "Create savings goals and monitor your progress along the way.",
    icon: PiggyBank,
  },
  {
    title: "Understand Your Spending",
    description:
      "Visualize your financial habits through charts and reports.",
    icon: ChartPie,
  },
  {
    title: "Monitor Your Income",
    description:
      "Track your earnings and understand where your money comes from.",
    icon: TrendingUp,
  },
  {
    title: "Secure and Private",
    description:
      "Designed to keep your personal financial information protected.",
    icon: ShieldCheck,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">

      {/* Navigation bar */}
      <header className="sticky top-0 z-50 border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link href="/" className="flex items-center gap-2">
            <div className="rounded-xl bg-primary p-2 text-white">
              <Wallet className="h-6 w-6" />
            </div>

            <span className="text-xl font-bold">
              Budget<span className="text-primary">Wise</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link href="/" className="text-sm font-medium">
              Home
            </Link>

            <a
              href="#features"
              className="text-sm text-muted-foreground hover:text-primary"
            >
              Features
            </a>

            <a
              href="#about"
              className="text-sm text-muted-foreground hover:text-primary"
            >
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>

            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>

        </nav>
      </header>

      <main>

        {/* Hero section */}
        <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:py-28">

          <div>
            <Badge className="mb-6 bg-emerald-100 px-4 py-2 text-emerald-800">
              Your personal finance companion
            </Badge>

            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
              Take control of
              <span className="block text-primary">
                your finances.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Track your income, manage expenses, create budgets,
              and reach your savings goals. Everything you need
              to manage your money in one simple platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Get Started for Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <a href="#features">
                <Button size="lg" variant="outline">
                  Explore Features
                </Button>
              </a>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Simple budgeting. Smarter spending. Better savings.
            </p>
          </div>

          {/* Sample dashboard preview */}
          <Card className="border-emerald-100 bg-white p-4 shadow-xl shadow-emerald-100/50 sm:p-6">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Financial Overview
                </p>

                <h2 className="text-xl font-bold">
                  Your Dashboard
                </h2>
              </div>

              <Badge variant="secondary">Preview</Badge>
            </div>

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm text-emerald-100">
                Total Balance
              </p>

              <h3 className="mt-2 text-4xl font-bold">
                $2,450.00
              </h3>

              <p className="mt-3 text-sm text-emerald-100">
                Your available balance
              </p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">

              <Card>
                <CardContent className="p-4">
                  <TrendingUp className="mb-3 h-5 w-5 text-emerald-600" />

                  <p className="text-sm text-muted-foreground">
                    Income
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    $3,500
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <TrendingDown className="mb-3 h-5 w-5 text-red-500" />

                  <p className="text-sm text-muted-foreground">
                    Expenses
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    $1,050
                  </p>
                </CardContent>
              </Card>

            </div>

            <div className="mt-5 rounded-xl border p-4">
              <div className="flex justify-between text-sm">
                <span className="font-medium">
                  Monthly Budget
                </span>
                <span className="font-semibold text-primary">
                  65%
                </span>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-emerald-100">
                <div className="h-full w-[65%] rounded-full bg-primary" />
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                $1,050 spent of $1,615
              </p>
            </div>

          </Card>

        </section>

        {/* Features section */}
        <section
          id="features"
          className="border-y bg-white px-6 py-20"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-12 text-center">
              <Badge variant="secondary" className="mb-4">
                Features
              </Badge>

              <h2 className="text-3xl font-bold md:text-4xl">
                Everything you need to manage your money
              </h2>

              <p className="mt-4 text-muted-foreground">
                Build better financial habits with BudgetWise.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <Card
                    key={feature.title}
                    className="transition-all hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
                  >
                    <CardHeader>
                      <div className="mb-3 w-fit rounded-xl bg-emerald-100 p-3 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>

                      <CardTitle className="text-lg">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent>
                      <p className="leading-relaxed text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}

            </div>
          </div>
        </section>

        {/* About and call-to-action section */}
        <section
          id="about"
          className="mx-auto max-w-7xl px-6 py-20"
        >
          <div className="rounded-3xl bg-primary px-6 py-16 text-center text-white">

            <h2 className="text-3xl font-bold md:text-4xl">
              Start your financial journey today.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-emerald-100">
              BudgetWise helps students, young adults, and anyone
              looking for a simpler way to manage their finances.
            </p>

            <Link href="/register">
              <Button
                size="lg"
                className="mt-8 bg-white text-primary hover:bg-emerald-100"
              >
                Create Your Account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>

          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 md:flex-row">

          <div className="flex items-center gap-2 font-bold">
            <Wallet className="h-5 w-5 text-primary" />
            BudgetWise
          </div>

          <p className="text-sm text-muted-foreground">
            © 2026 BudgetWise. All rights reserved.
          </p>

          <p className="text-sm text-muted-foreground">
            Developed by Team Sea
          </p>

        </div>
      </footer>

    </div>
  );
}
