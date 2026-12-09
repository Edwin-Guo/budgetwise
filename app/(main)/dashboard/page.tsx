"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, Plus, ArrowRight,
} from "lucide-react";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";

import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
  ChartLegend, ChartLegendContent, type ChartConfig,
} from "@/components/ui/chart";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

import { Progress } from "@/components/ui/progress";

import type { TransactionInput } from "@/schemas/transaction";
import type { BudgetInput } from "@/schemas/budget";
import type { CategoryInput } from "@/schemas/category";
import type { SavingsGoalInput } from "@/schemas/savingsGoal";

const chartConfig = {
  income: { label: "Income", color: "#047857" },
  expenses: { label: "Expenses", color: "#a7f3d0" },
} satisfies ChartConfig;

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

function getMonth(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const [transactions, setTransactions] =
    useState<(TransactionInput & { id: number })[]>([]);
  const [budgets, setBudgets] = useState<BudgetInput[]>([]);
  const [categories, setCategories] =
    useState<(CategoryInput & { id: number })[]>([]);
  const [savings, setSavings] = useState<SavingsGoalInput[]>([]);
  const [today, setToday] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load financial records from the existing APIs
  useEffect(() => {
    async function loadData() {
      try {
        const { data } = await supabase.auth.getSession();

        if (!data.session) {
          setError("Please log in first.");
          return;
        }

        const headers = {
          Authorization: `Bearer ${data.session.access_token}`,
        };

        const responses = await Promise.all([
          fetch("/api/transactions", { headers }),
          fetch("/api/budgets", { headers }),
          fetch("/api/categories", { headers }),
          fetch("/api/saving-goals", { headers }),
        ]);

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to load financial records.");
        }

        const [t, b, c, s] = await Promise.all(
          responses.map((response) => response.json())
        );

        setTransactions(t);
        setBudgets(b);
        setCategories(c);
        setSavings(s);
      } catch {
        setError("Unable to load dashboard data.");
      } finally {
        setToday(new Date());
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function categoryName(id: number) {
    return categories.find((category) => category.id === id)?.name
      || "Uncategorized";
  }

  if (!today) return <p>Loading dashboard...</p>;

  const currentMonth = getMonth(today);

  const monthlyTransactions = transactions.filter(
    (t) => t.transaction_date.startsWith(currentMonth)
  );

  const totalIncome = monthlyTransactions
    .filter((t) => t.type === "income")
    .reduce((total, t) => total + Number(t.amount), 0);

  const totalExpenses = monthlyTransactions
    .filter((t) => t.type === "expense")
    .reduce((total, t) => total + Number(t.amount), 0);

  const totalBalance = transactions.reduce(
    (total, t) => total + (
      t.type === "income" ? Number(t.amount) : -Number(t.amount)
    ), 0
  );

  const totalSavings = savings.reduce(
    (total, goal) => total + Number(goal.current_amount), 0
  );

  const stats = [
    { title: "Total Balance", value: totalBalance, icon: Wallet, color: "text-primary" },
    { title: "Monthly Income", value: totalIncome, icon: TrendingUp, color: "text-green-600" },
    { title: "Monthly Expenses", value: totalExpenses, icon: TrendingDown, color: "text-red-600" },
    { title: "Total Savings", value: totalSavings, icon: PiggyBank, color: "text-blue-600" },
  ];

  // Calculate income and expenses for the last six months
  const chartData = Array.from({ length: 6 }, (_, i) => {
    
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1);
    const month = getMonth(date);

    const records = transactions.filter(
      (t) => t.transaction_date.startsWith(month)
    );

    return {
      month: date.toLocaleDateString("en-CA", { month: "short" }),
      income: records.filter((t) => t.type === "income")
        .reduce((total, t) => total + Number(t.amount), 0),
      expenses: records.filter((t) => t.type === "expense")
        .reduce((total, t) => total + Number(t.amount), 0),
    };
  });

  const monthlyBudgets = budgets.filter(
    (budget) => budget.month.startsWith(currentMonth)
  );

  const recentTransactions = [...transactions]
    .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date))
    .slice(0, 5);

  if (loading) return <p>Loading dashboard...</p>;

  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-red-600">{error}</p>
        <Link href="/login" className="text-primary underline">
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here is your financial overview.
          </p>
        </div>
        <Link href="/transactions"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-white">
          <Plus className="h-4 w-4" /> Add Transaction
        </Link>
      </div>

      {/* Financial summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-white">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatMoney(stat.value)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Income and expenses chart */}
        <Card className="min-w-0 bg-white xl:col-span-2">
          <CardHeader>
            <CardTitle>Income vs. Expenses</CardTitle>
            <CardDescription>Financial activity over the last six months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${value}`} width={65} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="income" fill="var(--color-income)" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Budget overview */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>
            <CardDescription>Track your monthly spending limits.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {monthlyBudgets.length === 0 && <p>No budgets yet.</p>}

            {monthlyBudgets.map((budget) => {
              const spent = monthlyTransactions
                .filter((t) => t.category_id === budget.category_id && t.type === "expense")
                .reduce((total, t) => total + Number(t.amount), 0);

              const limit = Number(budget.limit_amount);
              const percent = limit > 0 ? Math.round(spent / limit * 100) : 0;

              return (
                <div key={`${budget.category_id}-${budget.month}`} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{categoryName(budget.category_id)}</span>
                    <span>{percent}%</span>
                  </div>
                  <Progress value={Math.min(percent, 100)} />
                  <p className="text-xs text-muted-foreground">
                    {formatMoney(spent)} of {formatMoney(limit)}
                  </p>
                </div>
              );
            })}
            <Link href="/budgets" className="flex items-center gap-2 text-sm text-primary">
              View all budgets <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your latest financial activity.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4}>No transactions yet.</TableCell>
                </TableRow>
              )}
              {recentTransactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.description}</TableCell>
                  <TableCell>{categoryName(t.category_id)}</TableCell>
                  <TableCell>{t.transaction_date}</TableCell>
                  <TableCell className={t.type === "income" ? "text-green-600" : "text-red-600"}>
                    {t.type === "income" ? "+" : "-"}{formatMoney(Number(t.amount))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Link href="/transactions" className="mt-4 flex items-center gap-2 text-sm text-primary">
            View all transactions <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>

      {/* Savings goals */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Savings Goals</CardTitle>
          <CardDescription>Track your savings progress.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {savings.length === 0 && <p>No savings goals yet.</p>}

          {savings.map((goal, index) => {
            const saved = Number(goal.current_amount);
            const target = Number(goal.target_amount);
            const percent = target > 0 ? Math.round(saved / target * 100) : 0;

            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{goal.name}</span>
                  <span>{percent}%</span>
                </div>
                <Progress value={Math.min(percent, 100)} />
                <p className="text-xs text-muted-foreground">
                  {formatMoney(saved)} of {formatMoney(target)}
                </p>
              </div>
            );
          })}
          <Link href="/savings" className="flex items-center gap-2 text-sm text-primary">
            View all savings goals <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
