
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays financial reports and analytics in BudgetWise.
 * It receives sample income, expense, and category records.
 * It filters financial information according to the selected month.
 * It calculates financial balances, spending percentages, and savings rates.
 * It displays financial summaries through interactive charts and tables.
 */

"use client";

import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Pie,
  PieChart,
  Cell,
  Line,
  LineChart,
} from "recharts";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Temporary monthly financial records
const monthlyData = [
  { month: "2026-07", income: 2800, expenses: 1700 },
  { month: "2026-08", income: 3100, expenses: 1900 },
  { month: "2026-09", income: 2900, expenses: 1500 },
  { month: "2026-10", income: 3300, expenses: 1800 },
  { month: "2026-11", income: 3200, expenses: 1600 },
  { month: "2026-12", income: 3500, expenses: 1050 },
];

// Temporary expense category records
const expenseRecords = [
  { month: "2026-07", category: "Housing", amount: 650 },
  { month: "2026-07", category: "Groceries", amount: 400 },
  { month: "2026-07", category: "Shopping", amount: 350 },
  { month: "2026-07", category: "Transportation", amount: 300 },

  { month: "2026-08", category: "Housing", amount: 650 },
  { month: "2026-08", category: "Groceries", amount: 450 },
  { month: "2026-08", category: "Shopping", amount: 500 },
  { month: "2026-08", category: "Transportation", amount: 300 },

  { month: "2026-09", category: "Housing", amount: 650 },
  { month: "2026-09", category: "Groceries", amount: 350 },
  { month: "2026-09", category: "Shopping", amount: 250 },
  { month: "2026-09", category: "Transportation", amount: 250 },

  { month: "2026-10", category: "Housing", amount: 650 },
  { month: "2026-10", category: "Groceries", amount: 450 },
  { month: "2026-10", category: "Shopping", amount: 400 },
  { month: "2026-10", category: "Transportation", amount: 300 },

  { month: "2026-11", category: "Housing", amount: 650 },
  { month: "2026-11", category: "Groceries", amount: 400 },
  { month: "2026-11", category: "Shopping", amount: 300 },
  { month: "2026-11", category: "Transportation", amount: 250 },

  { month: "2026-12", category: "Housing", amount: 650 },
  { month: "2026-12", category: "Groceries", amount: 195 },
  { month: "2026-12", category: "Shopping", amount: 120 },
  { month: "2026-12", category: "Transportation", amount: 85 },
];

// Expense chart colors
const colors: Record<string, string> = {
  Housing: "#047857",
  Groceries: "#34d399",
  Shopping: "#60a5fa",
  Transportation: "#f59e0b",
};

// Chart configurations
const comparisonConfig = {
  income: {
    label: "Income",
    color: "#047857",
  },
  expenses: {
    label: "Expenses",
    color: "#a7f3d0",
  },
} satisfies ChartConfig;

const spendingConfig = {
  amount: {
    label: "Expenses",
  },
  Housing: {
    label: "Housing",
    color: "#047857",
  },
  Groceries: {
    label: "Groceries",
    color: "#34d399",
  },
  Shopping: {
    label: "Shopping",
    color: "#60a5fa",
  },
  Transportation: {
    label: "Transportation",
    color: "#f59e0b",
  },
} satisfies ChartConfig;

const balanceConfig = {
  balance: {
    label: "Net Income",
    color: "#047857",
  },
} satisfies ChartConfig;

// Format financial amounts
function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

// Format month labels
function formatMonth(month: string) {
  return new Date(`${month}-01T12:00:00`).toLocaleDateString(
    "en-CA",
    {
      month: "short",
      year: "numeric",
    }
  );
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] =
    useState("2026-12");

  // Find financial records for the selected month
  const selectedData = monthlyData.find(
    (item) => item.month === selectedMonth
  );

  const income = selectedData?.income ?? 0;
  const expenses = selectedData?.expenses ?? 0;
  const balance = income - expenses;

  const savingsRate =
    income > 0
      ? ((income - expenses) / income) * 100
      : 0;

  // Group expense records by category
  const groupedExpenses = expenseRecords
    .filter((item) => item.month === selectedMonth)
    .reduce<Record<string, number>>((result, item) => {
      result[item.category] =
        (result[item.category] ?? 0) + item.amount;

      return result;
    }, {});

  const spendingData = Object.entries(groupedExpenses)
    .map(([category, amount]) => ({
      category,
      amount,
      fill: colors[category] ?? "#94a3b8",
    }))
    .sort((a, b) => b.amount - a.amount);

  // Prepare historical chart data
  const chartData = monthlyData.map((item) => ({
    ...item,
    label: formatMonth(item.month),
    balance: item.income - item.expenses,
  }));

  // Financial summary cards
  const stats = [
    {
      title: "Monthly Income",
      value: formatMoney(income),
      icon: TrendingUp,
      color: "text-emerald-600",
      background: "bg-emerald-100",
    },
    {
      title: "Monthly Expenses",
      value: formatMoney(expenses),
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-100",
    },
    {
      title: "Net Income",
      value: formatMoney(balance),
      icon: Wallet,
      color:
        balance >= 0 ? "text-primary" : "text-red-600",
      background: "bg-emerald-100",
    },
    {
      title: "Potential Savings Rate",
      value:
        income > 0
          ? `${savingsRate.toFixed(1)}%`
          : "N/A",
      icon: PiggyBank,
      color: "text-blue-600",
      background: "bg-blue-100",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-muted-foreground">
            Understand your spending and financial habits.
          </p>
        </div>

        <div className="flex items-center gap-3">

          <Label htmlFor="reportMonth">
            Month
          </Label>

          <Input
            id="reportMonth"
            type="month"
            value={selectedMonth}
            onChange={(e) =>
              setSelectedMonth(e.target.value)
            }
            className="w-48"
          />

        </div>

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
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Spending breakdown and comparison charts */}
      <div className="grid gap-6 xl:grid-cols-2">

        <Card className="min-w-0 bg-white">

          <CardHeader>

            <CardTitle>Spending Breakdown</CardTitle>

            <CardDescription>
              Expenses by category for the selected month.
            </CardDescription>

          </CardHeader>

          <CardContent>

            {spendingData.length > 0 ? (

              <>

                <ChartContainer
                  config={spendingConfig}
                  className="mx-auto h-[280px] w-full"
                >

                  <PieChart>

                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          nameKey="category"
                        />
                      }
                    />

                    <Pie
                      data={spendingData}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={3}
                    >

                      {spendingData.map((item) => (
                        <Cell
                          key={item.category}
                          fill={item.fill}
                        />
                      ))}

                    </Pie>

                  </PieChart>

                </ChartContainer>

                <div className="space-y-3">

                  {spendingData.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between text-sm"
                    >

                      <div className="flex items-center gap-2">

                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: item.fill,
                          }}
                        />

                        {item.category}

                      </div>

                      <span className="font-semibold">
                        {formatMoney(item.amount)}
                      </span>

                    </div>
                  ))}

                </div>

              </>

            ) : (

              <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                No expense records for this month.
              </div>

            )}

          </CardContent>

        </Card>

        {/* Income and expense comparison */}
        <Card className="min-w-0 bg-white">

          <CardHeader>

            <CardTitle>Income vs. Expenses</CardTitle>

            <CardDescription>
              Compare financial activity across six sample months.
            </CardDescription>

          </CardHeader>

          <CardContent>

            <ChartContainer
              config={comparisonConfig}
              className="h-[350px] w-full"
            >

              <BarChart accessibilityLayer data={chartData}>

                <CartesianGrid vertical={false} />

                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    value.split(" ")[0]
                  }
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

      </div>

      {/* Net income trend */}
      <Card className="min-w-0 bg-white">

        <CardHeader>

          <CardTitle>Net Income Trend</CardTitle>

          <CardDescription>
            Track the difference between your income and expenses.
          </CardDescription>

        </CardHeader>

        <CardContent>

          <ChartContainer
            config={balanceConfig}
            className="h-[280px] w-full"
          >

            <LineChart accessibilityLayer data={chartData}>

              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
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

              <Line
                type="monotone"
                dataKey="balance"
                stroke="var(--color-balance)"
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
              />

            </LineChart>

          </ChartContainer>

        </CardContent>

      </Card>

      {/* Expense category summary */}
      <Card className="bg-white">

        <CardHeader>

          <CardTitle>Expense Category Summary</CardTitle>

          <CardDescription>
            See where your money goes each month.
          </CardDescription>

        </CardHeader>

        <CardContent className="space-y-6">

          {spendingData.length === 0 ? (

            <p className="py-8 text-center text-muted-foreground">
              No expenses available.
            </p>

          ) : (

            spendingData.map((item) => {
              const percentage =
                expenses > 0
                  ? (item.amount / expenses) * 100
                  : 0;

              return (
                <div
                  key={item.category}
                  className="space-y-2"
                >

                  <div className="flex justify-between gap-3 text-sm">

                    <div className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor: item.fill,
                        }}
                      />

                      <span className="font-medium">
                        {item.category}
                      </span>

                    </div>

                    <span className="font-semibold">
                      {formatMoney(item.amount)}
                    </span>

                  </div>

                  <Progress
                    value={Math.min(percentage, 100)}
                  />

                  <p className="text-xs text-muted-foreground">
                    {percentage.toFixed(1)}% of total expenses
                  </p>

                </div>
              );
            })

          )}

        </CardContent>

      </Card>

      {/* Historical monthly financial summary */}
      <Card className="bg-white">

        <CardHeader>

          <CardTitle>Monthly Financial Summary</CardTitle>

          <CardDescription>
            Review your income, expenses, and net income.
          </CardDescription>

        </CardHeader>

        <CardContent>

          <div className="overflow-x-auto">

            <Table>

              <TableHeader>

                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>Income</TableHead>
                  <TableHead>Expenses</TableHead>
                  <TableHead>Net Income</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>

              </TableHeader>

              <TableBody>

                {[...monthlyData].reverse().map((item) => {
                  const netIncome =
                    item.income - item.expenses;

                  return (

                    <TableRow key={item.month}>

                      <TableCell className="font-medium">
                        {formatMonth(item.month)}
                      </TableCell>

                      <TableCell className="text-emerald-600">
                        {formatMoney(item.income)}
                      </TableCell>

                      <TableCell className="text-red-600">
                        {formatMoney(item.expenses)}
                      </TableCell>

                      <TableCell className="font-semibold">
                        {formatMoney(netIncome)}
                      </TableCell>

                      <TableCell>

                        {netIncome >= 0 ? (

                          <Badge className="bg-emerald-100 text-emerald-700">
                            Surplus
                          </Badge>

                        ) : (

                          <Badge className="bg-red-100 text-red-700">
                            Deficit
                          </Badge>

                        )}

                      </TableCell>

                    </TableRow>

                  );
                })}

              </TableBody>

            </Table>

          </div>

        </CardContent>

      </Card>

      {/* Temporary data notice */}
      <p className="text-center text-xs text-muted-foreground">
        Reports currently use sample financial records.
        Live reports will be available after database integration.
      </p>

    </div>
  );
}
