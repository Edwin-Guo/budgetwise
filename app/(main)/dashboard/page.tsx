
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise financial dashboard.
 * It receives temporary sample financial records and budget information.
 * It calculates income, expenses, balance, and budget percentages.
 * It organizes financial information into charts, cards, and tables.
 * It outputs a responsive overview of the user's financial activity.
 */

"use client";

import Link from "next/link";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Temporary monthly financial records
const chartData = [
  { month: "Jul", income: 2800, expenses: 1700 },
  { month: "Aug", income: 3100, expenses: 1900 },
  { month: "Sep", income: 2900, expenses: 1500 },
  { month: "Oct", income: 3300, expenses: 1800 },
  { month: "Nov", income: 3200, expenses: 1600 },
  { month: "Dec", income: 3500, expenses: 1050 },
];

const chartConfig = {
  income: {
    label: "Income",
    color: "#047857",
  },
  expenses: {
    label: "Expenses",
    color: "#a7f3d0",
  },
} satisfies ChartConfig;

// Temporary transaction records
const transactions = [
  {
    id: 1,
    name: "Monthly Salary",
    category: "Salary",
    date: "Dec 7, 2026",
    type: "income",
    amount: 3500,
  },
  {
    id: 2,
    name: "Monthly Rent",
    category: "Housing",
    date: "Dec 6, 2026",
    type: "expense",
    amount: 650,
  },
  {
    id: 3,
    name: "Grocery Shopping",
    category: "Groceries",
    date: "Dec 5, 2026",
    type: "expense",
    amount: 195,
  },
  {
    id: 4,
    name: "Clothing",
    category: "Shopping",
    date: "Dec 4, 2026",
    type: "expense",
    amount: 120,
  },
  {
    id: 5,
    name: "Transportation",
    category: "Transportation",
    date: "Dec 3, 2026",
    type: "expense",
    amount: 85,
  },
];

// Temporary monthly budgets
const budgets = [
  { name: "Groceries", spent: 195, limit: 300 },
  { name: "Transportation", spent: 85, limit: 200 },
  { name: "Shopping", spent: 120, limit: 150 },
];

// Temporary savings goals
const savingsGoals = [
  { name: "Emergency Fund", saved: 500, target: 2000 },
  { name: "Vacation", saved: 350, target: 1500 },
];

// Format financial values as Canadian dollars
function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

export default function DashboardPage() {

  // Calculate financial totals
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  const totalSavings = savingsGoals.reduce(
    (total, goal) => total + goal.saved,
    0
  );

  // Dashboard summary cards
  const stats = [
    {
      title: "Total Balance",
      value: totalBalance,
      icon: Wallet,
      color: "text-primary",
      background: "bg-emerald-100",
      description: "Income minus expenses",
    },
    {
      title: "Total Income",
      value: totalIncome,
      icon: TrendingUp,
      color: "text-emerald-600",
      background: "bg-emerald-100",
      description: "Income this month",
    },
    {
      title: "Total Expenses",
      value: totalExpenses,
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-100",
      description: "Expenses this month",
    },
    {
      title: "Total Savings",
      value: totalSavings,
      icon: PiggyBank,
      color: "text-blue-600",
      background: "bg-blue-100",
      description: "Progress across savings goals",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Dashboard heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              Dashboard
            </h1>

            <Badge variant="secondary">
              Demo
            </Badge>
          </div>

          <p className="text-muted-foreground">
            Welcome back! Here is your financial overview.
          </p>
        </div>

        <Link
          href="/transactions"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Add Transaction
        </Link>

      </div>

      {/* Financial summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title} className="bg-white">

              <CardHeader className="flex flex-row items-center justify-between gap-2">

                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>

                <div className={`rounded-lg p-2 ${stat.background}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>

              </CardHeader>

              <CardContent>

                <p className="text-2xl font-bold">
                  {formatMoney(stat.value)}
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  {stat.description}
                </p>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Financial chart and budget overview */}
      <div className="grid gap-6 xl:grid-cols-3">

        <Card className="min-w-0 bg-white xl:col-span-2">

          <CardHeader>
            <CardTitle>Income vs. Expenses</CardTitle>

            <CardDescription>
              Your financial activity over the last six months.
            </CardDescription>
          </CardHeader>

          <CardContent>

            <ChartContainer
              config={chartConfig}
              className="h-[300px] w-full"
            >

              <BarChart accessibilityLayer data={chartData}>

                <CartesianGrid vertical={false} />

                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                  width={65}
                />

                <ChartTooltip
                  content={<ChartTooltipContent />}
                />

                <ChartLegend
                  content={<ChartLegendContent />}
                />

                <Bar
                  dataKey="income"
                  fill="var(--color-income)"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expenses"
                  fill="var(--color-expenses)"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>

            </ChartContainer>

          </CardContent>

        </Card>

        {/* Monthly budget progress */}
        <Card className="bg-white">

          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>

            <CardDescription>
              Track your monthly spending limits.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">

            {budgets.map((budget) => {
              const percentage = Math.round(
                (budget.spent / budget.limit) * 100
              );

              return (
                <div key={budget.name} className="space-y-2">

                  <div className="flex justify-between text-sm">
                    <span className="font-medium">
                      {budget.name}
                    </span>

                    <span className="font-semibold text-primary">
                      {percentage}%
                    </span>
                  </div>

                  <Progress value={Math.min(percentage, 100)} />

                  <p className="text-xs text-muted-foreground">
                    {formatMoney(budget.spent)} of{" "}
                    {formatMoney(budget.limit)}
                  </p>

                </div>
              );
            })}

            <Link
              href="/budgets"
              className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View all budgets
              <ArrowRight className="h-4 w-4" />
            </Link>

          </CardContent>

        </Card>

      </div>

      {/* Recent transactions and savings goals */}
      <div className="grid gap-6 xl:grid-cols-3">

        <Card className="min-w-0 bg-white xl:col-span-2">

          <CardHeader>

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <CardTitle>Recent Transactions</CardTitle>

                <CardDescription className="mt-1">
                  Your latest financial activity.
                </CardDescription>
              </div>

              <Link
                href="/transactions"
                className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>

            </div>

          </CardHeader>

          <CardContent>

            <div className="overflow-x-auto">

              <Table>

                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>

                  {transactions.map((transaction) => {
                    const isIncome =
                      transaction.type === "income";

                    return (
                      <TableRow key={transaction.id}>

                        <TableCell>

                          <div className="flex items-center gap-3">

                            <div
                              className={`rounded-full p-2 ${
                                isIncome
                                  ? "bg-emerald-100 text-emerald-600"
                                  : "bg-red-100 text-red-600"
                              }`}
                            >
                              {isIncome ? (
                                <ArrowDownLeft className="h-4 w-4" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4" />
                              )}
                            </div>

                            <span className="font-medium">
                              {transaction.name}
                            </span>

                          </div>

                        </TableCell>

                        <TableCell>
                          <Badge variant="secondary">
                            {transaction.category}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-muted-foreground">
                          {transaction.date}
                        </TableCell>

                        <TableCell
                          className={`text-right font-semibold ${
                            isIncome
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatMoney(transaction.amount)}
                        </TableCell>

                      </TableRow>
                    );
                  })}

                </TableBody>

              </Table>

            </div>

          </CardContent>

        </Card>

        {/* Savings goals overview */}
        <Card className="bg-white">

          <CardHeader>
            <CardTitle>Savings Goals</CardTitle>

            <CardDescription>
              Keep working toward your financial goals.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">

            {savingsGoals.map((goal) => {
              const percentage = Math.round(
                (goal.saved / goal.target) * 100
              );

              return (
                <div
                  key={goal.name}
                  className="space-y-3 rounded-xl border p-4"
                >

                  <div className="flex items-center gap-2">
                    <PiggyBank className="h-5 w-5 text-primary" />

                    <h3 className="text-sm font-semibold">
                      {goal.name}
                    </h3>
                  </div>

                  <p className="text-lg font-bold text-primary">
                    {formatMoney(goal.saved)}
                  </p>

                  <Progress value={Math.min(percentage, 100)} />

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Goal: {formatMoney(goal.target)}
                    </span>

                    <span>{percentage}%</span>
                  </div>

                </div>
              );
            })}

            <Link
              href="/savings"
              className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View savings goals
              <ArrowRight className="h-4 w-4" />
            </Link>

          </CardContent>

        </Card>

      </div>

      {/* Temporary data notice */}
      <p className="text-center text-xs text-muted-foreground">
        This dashboard uses sample data for frontend development.
      </p>

    </div>
  );
}
