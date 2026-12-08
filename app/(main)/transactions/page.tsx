
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Manages income and expense records in BudgetWise.
 * It accepts transaction names, categories, amounts, types, and dates.
 * It validates and processes transaction additions, edits, and deletions.
 * It calculates financial totals and filters transaction records.
 * It displays financial information using responsive shadcn components.
 */

"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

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

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Transaction data structure
type Transaction = {
  id: number;
  name: string;
  category: string;
  type: "income" | "expense";
  amount: number;
  date: string;
};

// Temporary sample records
const initialTransactions: Transaction[] = [
  {
    id: 1,
    name: "Monthly Salary",
    category: "Salary",
    type: "income",
    amount: 3500,
    date: "2026-12-07",
  },
  {
    id: 2,
    name: "Monthly Rent",
    category: "Housing",
    type: "expense",
    amount: 650,
    date: "2026-12-06",
  },
  {
    id: 3,
    name: "Grocery Shopping",
    category: "Groceries",
    type: "expense",
    amount: 195,
    date: "2026-12-05",
  },
  {
    id: 4,
    name: "Clothing",
    category: "Shopping",
    type: "expense",
    amount: 120,
    date: "2026-12-04",
  },
  {
    id: 5,
    name: "Transportation",
    category: "Transportation",
    type: "expense",
    amount: 85,
    date: "2026-12-03",
  },
];

// Available transaction categories
const incomeCategories = [
  "Salary",
  "Freelance",
  "Investment",
  "Gift",
  "Other Income",
];

const expenseCategories = [
  "Housing",
  "Groceries",
  "Transportation",
  "Shopping",
  "Food & Dining",
  "Entertainment",
  "Education",
  "Healthcare",
  "Bills & Utilities",
  "Other Expense",
];

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

function today() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function TransactionsPage() {
  // Transaction and filter state
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("Groceries");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  // Calculate financial totals
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  // Search and filter records
  const filteredTransactions = transactions
    .filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesType =
        filter === "all" || item.type === filter;

      return matchesSearch && matchesType;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  // Open the add transaction form
  function openAddDialog() {
    setEditingId(null);
    setName("");
    setType("expense");
    setCategory("Groceries");
    setAmount("");
    setDate(today());
    setError("");
    setDialogOpen(true);
  }

  // Populate the edit transaction form
  function openEditDialog(transaction: Transaction) {
    setEditingId(transaction.id);
    setName(transaction.name);
    setType(transaction.type);
    setCategory(transaction.category);
    setAmount(transaction.amount.toString());
    setDate(transaction.date);
    setError("");
    setDialogOpen(true);
  }

  // Update categories when transaction type changes
  function changeType(value: "income" | "expense") {
    setType(value);

    setCategory(
      value === "income"
        ? incomeCategories[0]
        : expenseCategories[0]
    );
  }

  // Save a new or existing transaction
  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !name.trim() ||
      !category ||
      !date ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError("Please enter valid transaction information.");
      return;
    }

    const transaction: Transaction = {
      id: editingId ?? Date.now(),
      name: name.trim(),
      type,
      category,
      amount: Math.round(numericAmount * 100) / 100,
      date,
    };

    if (editingId !== null) {
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === editingId ? transaction : item
        )
      );
    } else {
      setTransactions((previous) => [
        transaction,
        ...previous,
      ]);
    }

    setDialogOpen(false);
    setError("");
  }

  // Remove a selected transaction
  function handleDelete() {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== deleteId)
    );

    setDeleteId(null);
  }

  const categories =
    type === "income" ? incomeCategories : expenseCategories;

  const stats = [
    {
      title: "Total Income",
      value: totalIncome,
      icon: TrendingUp,
      color: "text-emerald-600",
      background: "bg-emerald-100",
    },
    {
      title: "Total Expenses",
      value: totalExpenses,
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-100",
    },
    {
      title: "Net Balance",
      value: totalBalance,
      icon: Wallet,
      color: "text-primary",
      background: "bg-emerald-100",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Transactions
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage and track your income and expenses.
          </p>
        </div>

        <Button onClick={openAddDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Transaction
        </Button>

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
                <p className="text-2xl font-bold">
                  {formatMoney(stat.value)}
                </p>
              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Transaction history */}
      <Card className="bg-white">

        <CardHeader>
          <CardTitle>Transaction History</CardTitle>

          <CardDescription>
            View, search, edit, and manage your financial records.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">

          {/* Search and filter controls */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative flex-1">

              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                aria-label="Search transactions"
              />

            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter transactions by type"
              className="rounded-lg border bg-white px-4 py-2 text-sm"
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>

          </div>

          {/* Transaction table */}
          <div className="overflow-x-auto">

            <Table>

              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">
                    Amount
                  </TableHead>
                  <TableHead className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>

                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No transactions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (

                    <TableRow key={transaction.id}>

                      <TableCell className="font-medium">
                        {transaction.name}
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary">
                          {transaction.category}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {transaction.date}
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={
                            transaction.type === "income"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }
                        >
                          {transaction.type === "income"
                            ? "Income"
                            : "Expense"}
                        </Badge>
                      </TableCell>

                      <TableCell
                        className={`text-right font-semibold ${
                          transaction.type === "income"
                            ? "text-emerald-600"
                            : "text-red-600"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </TableCell>

                      <TableCell>

                        <div className="flex justify-end gap-2">

                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${transaction.name}`}
                            onClick={() => openEditDialog(transaction)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${transaction.name}`}
                            className="text-red-500 hover:bg-red-50"
                            onClick={() => setDeleteId(transaction.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>

                        </div>

                      </TableCell>

                    </TableRow>
                  ))
                )}

              </TableBody>

            </Table>

          </div>

          <p className="text-sm text-muted-foreground">
            Showing {filteredTransactions.length} of{" "}
            {transactions.length} transactions
          </p>

        </CardContent>

      </Card>

      {/* Add and edit transaction dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              {editingId !== null
                ? "Edit Transaction"
                : "Add Transaction"}
            </DialogTitle>

            <DialogDescription>
              Enter your income or expense information.
            </DialogDescription>

          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">

            <div className="space-y-2">

              <Label htmlFor="name">
                Transaction name
              </Label>

              <Input
                id="name"
                placeholder="e.g. Grocery shopping"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

            </div>

            <div className="space-y-2">

              <Label htmlFor="type">Transaction type</Label>

              <select
                id="type"
                value={type}
                onChange={(e) =>
                  changeType(e.target.value as "income" | "expense")
                }
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

            </div>

            <div className="space-y-2">

              <Label htmlFor="category">Category</Label>

              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
                required
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

            </div>

            <div className="space-y-2">

              <Label htmlFor="amount">Amount ($)</Label>

              <Input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

            </div>

            <div className="space-y-2">

              <Label htmlFor="date">Date</Label>

              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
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
                  : "Add Transaction"}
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
              Delete Transaction?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to delete this transaction?
              This action cannot be undone.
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
              Delete Transaction
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

      <p className="text-center text-xs text-muted-foreground">
        Demo data only. Changes are temporary until database integration.
      </p>

    </div>
  );
}
