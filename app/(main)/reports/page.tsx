"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from "lucide-react";

import {
  Bar, BarChart, CartesianGrid, XAxis, YAxis,
  Pie, PieChart, Cell, Line, LineChart,
} from "recharts";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

import {
  Card, CardHeader, CardTitle, CardDescription, CardContent,
} from "@/components/ui/card";

import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
  ChartLegend, ChartLegendContent, type ChartConfig,
} from "@/components/ui/chart";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

import type { TransactionInput } from "@/schemas/transaction";
import type { CategoryInput } from "@/schemas/category";

type Category = CategoryInput & { id: number };

const colors = [
  "#047857", "#34d399", "#60a5fa",
  "#f59e0b", "#a78bfa", "#f87171",
];

const chartConfig = {
  income: { label: "Income", color: "#047857" },
  expenses: { label: "Expenses", color: "#a7f3d0" },
  balance: { label: "Net Income", color: "#047857" },
  amount: { label: "Expenses" },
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

export default function ReportsPage() {
  const [transactions, setTransactions] = useState<TransactionInput[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve financial records from Supabase
  useEffect(() => {
    async function loadData() {
      try {
        setSelectedMonth(getMonth(new Date()));

        const { data } = await supabase.auth.getSession();

        if (!data.session) {
          setError("Please log in first.");
          return;
        }

        const headers = {
          Authorization: `Bearer ${data.session.access_token}`,
        };

        const [transactionResponse, categoryResponse] = await Promise.all([
          fetch("/api/transactions", { headers }),
          fetch("/api/categories", { headers }),
        ]);

        if (!transactionResponse.ok || !categoryResponse.ok) {
          throw new Error("Unable to load financial records.");
        }

        setTransactions(await transactionResponse.json());
        setCategories(await categoryResponse.json());
      } catch {
        setError("Unable to load reports.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function categoryName(id: number) {
    return categories.find((c) => c.id === id)?.name || "Uncategorized";
  }

  // Calculate income and expenses for a month
  function monthlyTotals(month: string) {
    const records = transactions.filter(
      (t) => t.transaction_date.startsWith(month)
    );

    const income = records
      .filter((t) => t.type === "income")
      .reduce((total, t) => total + Number(t.amount), 0);

    const expenses = records
      .filter((t) => t.type === "expense")
      .reduce((total, t) => total + Number(t.amount), 0);

    return { income, expenses, balance: income - expenses };
  }

  if (loading) return <p>Loading reports...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!selectedMonth) return <p>No month selected.</p>;

  const { income, expenses, balance } = monthlyTotals(selectedMonth);
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  const stats = [
    {
      title: "Monthly Income",
      value: formatMoney(income),
      icon: TrendingUp,
      color: "text-emerald-600",
    },
    {
      title: "Monthly Expenses",
      value: formatMoney(expenses),
      icon: TrendingDown,
      color: "text-red-600",
    },
    {
      title: "Net Income",
      value: formatMoney(balance),
      icon: Wallet,
      color: balance >= 0 ? "text-primary" : "text-red-600",
    },
    {
      title: "Potential Savings Rate",
      value: income > 0 ? `${savingsRate.toFixed(1)}%` : "N/A",
      icon: PiggyBank,
      color: "text-blue-600",
    },
  ];

  // Group expenses by category
  const groupedExpenses: Record<string, number> = {};

  transactions
    .filter((t) =>
      t.type === "expense" &&
      t.transaction_date.startsWith(selectedMonth)
    )
    .forEach((t) => {
      const name = categoryName(t.category_id);
      groupedExpenses[name] = (groupedExpenses[name] || 0) + Number(t.amount);
    });

  const spendingData = Object.entries(groupedExpenses)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount], index) => ({
      category,
      amount,
      fill: colors[index % colors.length],
    }));

  // Prepare six months of financial history
  const [year, month] = selectedMonth.split("-").map(Number);

  const chartData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(year, month - 6 + i, 1);
    const monthKey = getMonth(date);

    return {
      month: monthKey,
      label: date.toLocaleDateString("en-CA", {
        month: "short",
        year: "numeric",
      }),
      ...monthlyTotals(monthKey),
    };
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Understand your spending and financial habits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Label htmlFor="reportMonth">Month</Label>
          <Input
            id="reportMonth"
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
            className="w-48"
          />
        </div>
      </div>

      {/* Financial summary cards */}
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
              <p className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">

        {/* Spending breakdown */}
        <Card className="min-w-0 bg-white">
          <CardHeader>
            <CardTitle>Spending Breakdown</CardTitle>
            <CardDescription>Expenses by category.</CardDescription>
          </CardHeader>
          <CardContent>
            {spendingData.length === 0 ? (
              <p className="py-12 text-center text-muted-foreground">
                No expenses for this month.
              </p>
            ) : (
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="category" />} />
                  <Pie
                    data={spendingData}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                  >
                    {spendingData.map((item) => (
                      <Cell key={item.category} fill={item.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Income and expenses */}
        <Card className="min-w-0 bg-white">
          <CardHeader>
            <CardTitle>Income vs. Expenses</CardTitle>
            <CardDescription>Six months of financial activity.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickFormatter={(value) => value.split(" ")[0]} />
                <YAxis tickFormatter={(value) => `$${value}`} width={65} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="income" fill="var(--color-income)" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Net income trend */}
      <Card className="min-w-0 bg-white">
        <CardHeader>
          <CardTitle>Net Income Trend</CardTitle>
          <CardDescription>Track your income minus expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[280px] w-full">
            <LineChart data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(value) => `$${value}`} width={65} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="balance"
                stroke="var(--color-balance)"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Expense category summary */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Expense Category Summary</CardTitle>
          <CardDescription>See where your money goes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {spendingData.length === 0 && <p>No expenses available.</p>}

          {spendingData.map((item) => {
            const percentage = expenses > 0
              ? (item.amount / expenses) * 100 : 0;

            return (
              <div key={item.category} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.fill }} />
                    {item.category}
                  </span>
                  <span>{formatMoney(item.amount)}</span>
                </div>
                <Progress value={Math.min(percentage, 100)} />
                <p className="text-xs text-muted-foreground">
                  {percentage.toFixed(1)}% of total expenses
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Monthly financial summary */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Monthly Financial Summary</CardTitle>
          <CardDescription>Review your monthly financial records.</CardDescription>
        </CardHeader>
        <CardContent>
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
              {[...chartData].reverse().map((item) => (
                <TableRow key={item.month}>
                  <TableCell>{item.label}</TableCell>
                  <TableCell className="text-green-600">
                    {formatMoney(item.income)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatMoney(item.expenses)}
                  </TableCell>
                  <TableCell>{formatMoney(item.balance)}</TableCell>
                  <TableCell>
                    <Badge className={
                      item.balance > 0 ? "bg-emerald-100 text-emerald-700"
                      : item.balance < 0 ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                    }>
                      {item.balance > 0 ? "Surplus"
                        : item.balance < 0 ? "Deficit" : "Balanced"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}