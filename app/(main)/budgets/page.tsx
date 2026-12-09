
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Manages monthly spending budgets in BudgetWise.
 * It accepts budget categories, spending limits, and selected months.
 * It validates and processes budget creation, updates, and deletions.
 * It calculates spending percentages and remaining budget amounts.
 * It displays financial summaries and progress using shadcn components.
 * 
 * Modified: Adrianne Shean Pacifico
 * Date: December 8, 2026
 * Connects budgets page to the supabase database through api routes
 * spending is calculated from the user's real expense transactions
 */

"use client";

import { useState, useEffect } from "react";
import {authFetch} from "@/lib/authFetch";
import type {LucideIcon} from "lucide-react";

import {
  Plus,
  Pencil,
  Trash2,
  Wallet,
  ShoppingCart,
  ShoppingBag,
  Car,
  House,
  Utensils,
  GraduationCap,
  HeartPulse,
  Zap,
  Gamepad2,
  TrendingDown,
  PiggyBank,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

// Budget data structure
type Budget = {
  id: number;
  category_id: number;
  limit_amount: number;
  month: string;
};

type Category = {
  id: number;
  name: string;
  type: "income" | "expense"
};

type Transaction = {
  id: number;
  category_id: number | null;
  type: "income" | "expense";
  amount: number;
  transaction_date: string;
};

// icons for each category name
const categoryIcons: Record<string, LucideIcon> = {
  Groceries: ShoppingCart,
  Food: Utensils,
  "Food & Dining": Utensils,
  Rent: House,
  Housing: House,
  Transportation: Car,
  Shopping: ShoppingBag,
  Entertainment: Gamepad2,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Utilities: Zap,
  "Bills & Utilities": Zap
};

// Format amounts as Canadian currency
function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

export default function BudgetsPage() {
  // Data loaded from the database
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("2026-12");

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [deleteId, setDeleteId] =
    useState<number | null>(null);

  // Form state
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit] = useState("");
  const [month, setMonth] = useState("2026-12");
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [budgetRes, catRes, txRes] = await Promise.all([
          authFetch("/api/budgets"),
          authFetch("/api/categories"),
          authFetch("/api/transactions")
        ]);
        if (!budgetRes.ok || !catRes.ok || !txRes.ok) {
          setLoadError("Could not load budgets");
          setLoading(false);
          return;
        }

        const budgetRows = await budgetRes.json();
        const catRows = await catRes.json();
        const txRows = await txRes.json();

        setBudgets(budgetRows);
        setCategories(catRows);
        setTransactions(txRows);
      }
      catch {
        setLoadError("Could not load budgets.");
      }
      setLoading(false);
    };
    load();
  }, []);

  const categoryName = (id: number | null) => categories.find((c) => c.id === id)?.name ?? "Uncategorized";

  const visibleCategories = categories.filter((item) => item.type === "expense");

  const spentFor = (budget: Budget) => transactions.filter((item) => 
  item.type === "expense" &&
  item.category_id === budget.category_id &&
  item.transaction_date.slice(0, 7) === budget.month.slice(0, 7))
  .reduce((total, item) => total + Number(item.amount), 0);

  const filteredBudgets = budgets.filter((budget) => budget.month.slice(0, 7) === selectedMonth);

  const totalBudget = filteredBudgets.reduce((total, budget) => total + Number(budget.limit_amount), 0);

  const totalSpent = filteredBudgets.reduce((total, budget) => total + spentFor(budget), 0);

  const totalRemaining = totalBudget - totalSpent;

  function openAddDialog() {
    setEditingId(null);
    setCategoryId(String(visibleCategories[0]?.id ?? ""));
    setLimit("");
    setMonth(selectedMonth);
    setError("");
    setDialogOpen(true);
  }

  function openEditDialog(budget: Budget) {
    setEditingId(budget.id);
    setCategoryId(String(budget.category_id));
    setLimit(String(budget.limit_amount));
    setMonth(budget.month.slice(0, 7));
    setError("");
    setDialogOpen(true);
  }

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericLimit = Number(limit);

    if (!categoryId || !month || !limit ||  numericLimit < 0.01) {
      setError("Please enter a valid spending limit.");
      return;
    }

    const duplicate = budgets.some((budget) => 
    budget.category_id === Number(categoryId) &&
    budget.month.slice(0, 7) === month &&
    budget.id !== editingId);

    if (duplicate) {
      setError("A budget already exists for this category and month.");
      return;
    }

    const body = {
      category_id: Number(categoryId),
      month: month + "-01",
      limit_amount: Math.round(numericLimit * 100) / 100
    };

    const response = await authFetch(
      editingId !== null ? "/api/budgets/" + editingId : "/api/budgets", {
        method: editingId != null ? "PUT" : "POST",
        body: JSON.stringify(body)
      }
    );

    if (!response.ok) {
      const result = await response.json();
      setError(result.error ?? "Could not save budget.");
      return;
    }

    const saved: Budget = await response.json();

    if (editingId !== null) {
      setBudgets((previous) =>
        previous.map((item) => (item.id === editingId ? saved : item))
      );
    } 
    else {
      setBudgets((previous) => [...previous, saved]);
    }

    setSelectedMonth(month);
    setDialogOpen(false);
    setError("");
  }

  async function handleDelete() {
    if (deleteId === null) {
      return;
    }

    const response = await authFetch("/api/budgets/" + deleteId, {
      method: "DELETE",
    });
    if (!response.ok) {
      const result = await response.json();
      setLoadError(result.error ?? "Could not delete budget.");
      setDeleteId(null);
      return;
    }

    setBudgets((previous) => previous.filter((budget) => budget.id !== deleteId));
    setDeleteId(null);
  }
  // Summary card information
  const stats = [
    {
      title: "Total Budget",
      amount: totalBudget,
      icon: Wallet,
      color: "text-primary",
      background: "bg-emerald-100",
    },
    {
      title: "Total Spent",
      amount: totalSpent,
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-100",
    },
    {
      title: "Remaining Budget",
      amount: totalRemaining,
      icon: PiggyBank,
      color:
        totalRemaining >= 0
          ? "text-emerald-600"
          : "text-red-600",
      background: "bg-emerald-100",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Budgets
          </h1>

          <p className="mt-2 text-muted-foreground">
            Plan your spending and stay within your limits.
          </p>
        </div>

        <Button onClick={openAddDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Budget
        </Button>

      </div>
      {loading && (
        <p role="status" className="text-center text-sm text-muted-foreground">Loading budgets...</p>
      )}

      {loadError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{loadError}</p>
      )}

      {/* Monthly filter */}
      <div className="flex flex-wrap items-center gap-3">
        <Label htmlFor="selectedMonth">
          Budget month
        </Label>

        <Input
          id="selectedMonth"
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-full sm:w-48"
          required
        />
      </div>

      {/* Financial summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title} className="bg-white">

              <CardHeader className="flex flex-row items-center justify-between">

                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>

                <div className={`rounded-lg p-2 ${stat.background}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>

              </CardHeader>

              <CardContent>
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {formatMoney(stat.amount)}
                </p>
              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Monthly budget overview */}
      <div>
        <h2 className="text-xl font-semibold">
          Monthly Budgets
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Monitor your spending across different categories.
        </p>
      </div>

      {/* Empty state */}
      {!loading && filteredBudgets.length === 0 && (
        <Card className="bg-white">

          <CardContent className="flex flex-col items-center py-16 text-center">

            <div className="mb-4 rounded-full bg-emerald-100 p-4">
              <Wallet className="h-8 w-8 text-primary" />
            </div>

            <h3 className="text-lg font-semibold">
              No budgets yet
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Create a budget to start tracking your spending.
            </p>

            <Button
              onClick={openAddDialog}
              className="mt-5"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Budget
            </Button>

          </CardContent>

        </Card>
      )}

      {/* Budget cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {filteredBudgets.map((budget) => {
          const name = categoryName(budget.category_id);
          const limitAmount = Number(budget.limit_amount);
          const spent = spentFor(budget);

          const percentage = Math.round(
            (spent / limitAmount) * 100
          );

          const remaining = limitAmount - spent;

          const Icon = categoryIcons[name] ?? Wallet;

          return (
            <Card key={budget.id} className="bg-white">

              <CardHeader>

                <div className="flex items-center justify-between gap-2">

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-emerald-100 p-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                      <CardTitle className="text-base">
                        {name}
                      </CardTitle>

                      <CardDescription>
                        Monthly budget
                      </CardDescription>
                    </div>

                  </div>

                  <div className="flex gap-1">

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${name} budget`}
                      onClick={() => openEditDialog(budget)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${name} budget`}
                      className="text-red-500 hover:bg-red-50"
                      onClick={() => setDeleteId(budget.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                  </div>

                </div>

              </CardHeader>

              <CardContent className="space-y-5">

                {/* Spending amount */}
                <div>

                  <p className="text-2xl font-bold">
                    {formatMoney(spent)}
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    of {formatMoney(limitAmount)} budget
                  </p>

                </div>

                {/* Spending progress */}
                <div className="space-y-2">

                  <div className="flex justify-between text-sm">

                    <span className="text-muted-foreground">
                      Budget used
                    </span>

                    <span
                      className={`font-semibold ${
                        percentage >= 100
                          ? "text-red-600"
                          : percentage >= 80
                          ? "text-amber-600"
                          : "text-primary"
                      }`}
                    >
                      {percentage}%
                    </span>

                  </div>

                  <Progress value={Math.min(percentage, 100)} />

                </div>

                {/* Budget status */}
                <div className="flex flex-wrap items-center justify-between gap-2">

                  <p
                    className={`text-sm font-medium ${
                      remaining < 0
                        ? "text-red-600"
                        : "text-primary"
                    }`}
                  >
                    {formatMoney(Math.abs(remaining))}
                    {remaining < 0 ? " over budget" : " remaining"}
                  </p>

                  {percentage >= 100 ? (
                    <Badge className="bg-red-100 text-red-700">
                      {percentage > 100 ? "Over budget" : "Limit reached"}
                    </Badge>
                  ) : percentage >= 80 ? (
                    <Badge className="bg-amber-100 text-amber-700">
                      Near limit
                    </Badge>
                  ) : (
                    <Badge className="bg-emerald-100 text-emerald-700">
                      On track
                    </Badge>
                  )}

                </div>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Create and edit budget dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              {editingId !== null
                ? "Edit Budget"
                : "Create Budget"}
            </DialogTitle>

            <DialogDescription>
              Set a monthly spending limit for an expense category.
            </DialogDescription>

          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">

            {/* Budget category */}
            <div className="space-y-2">

              <Label htmlFor="category">
                Category
              </Label>

              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
                required
              >
                {visibleCategories.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.name}
                  </option>
                ))}
              </select>

            </div>

            {/* Spending limit */}
            <div className="space-y-2">

              <Label htmlFor="limit">
                Monthly spending limit ($)
              </Label>

              <Input
                id="limit"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 500"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />

            </div>

            {/* Budget month */}
            <div className="space-y-2">

              <Label htmlFor="month">
                Month
              </Label>

              <Input
                id="month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                required
              />

            </div>

            {/* Validation message */}
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <DialogFooter>

              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit">
                {editingId !== null
                  ? "Save Changes"
                  : "Create Budget"}
              </Button>

            </DialogFooter>

          </form>

        </DialogContent>

      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              Delete Budget?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to delete this budget?
              Your transaction records will not be affected.
            </DialogDescription>

          </DialogHeader>

          <DialogFooter>

            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleDelete}
            >
              Delete Budget
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>
    </div>
  );
}
