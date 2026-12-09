"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Search, Pencil, Trash2, Wallet, TrendingUp, TrendingDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";

import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

import type { TransactionInput } from "@/schemas/transaction";
import type { CategoryInput } from "@/schemas/category";

type Transaction = TransactionInput & { id: number };
type Category = CategoryInput & { id: number };

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

// Send authenticated requests to the existing APIs
async function apiRequest(url: string, method = "GET", body?: TransactionInput) {
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    throw new Error("Please log in first.");
  }

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  };

  let response = await fetch(url, options);

  if (method === "PATCH" && response.status === 405) {
    response = await fetch(url, { ...options, method: "PUT" });
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.error || "Request failed.");
  }

  return result;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load transactions and categories from Supabase
  async function loadData() {
    try {
      const [records, categoryRecords] = await Promise.all([
        apiRequest("/api/transactions"),
        apiRequest("/api/categories"),
      ]);

      setTransactions(records);
      setCategories(categoryRecords);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function categoryName(id: number) {
    return categories.find((c) => c.id === id)?.name || "Uncategorized";
  }

  // Open the transaction form
  function openAddDialog() {
    setEditingId(null);
    setName("");
    setType("expense");
    setCategory("");
    setAmount("");

    const today = new Date();
    setDate(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
    );

    setError("");
    setDialogOpen(true);
  }

  function openEditDialog(transaction: Transaction) {
    setEditingId(transaction.id);
    setName(transaction.description);
    setType(transaction.type);
    setCategory(String(transaction.category_id));
    setAmount(String(transaction.amount));
    setDate(transaction.transaction_date);
    setError("");
    setDialogOpen(true);
  }

  // Save a transaction to Supabase
  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !category || Number(amount) <= 0 || !date) {
      setError("Please complete all fields.");
      return;
    }

    const transaction: TransactionInput = {
      description: name.trim(),
      type,
      category_id: Number(category),
      amount: Number(amount),
      transaction_date: date,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await apiRequest(
          `/api/transactions/${editingId}`,
          "PATCH",
          transaction
        );
      } else {
        await apiRequest("/api/transactions", "POST", transaction);
      }

      setDialogOpen(false);
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a transaction from Supabase
  async function handleDelete() {
    if (deleteId === null) return;

    setSaving(true);
    setError("");

    try {
      await apiRequest(`/api/transactions/${deleteId}`, "DELETE");
      setDeleteId(null);
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((total, t) => total + Number(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((total, t) => total + Number(t.amount), 0);

  const stats = [
    { title: "Total Income", value: totalIncome, icon: TrendingUp },
    { title: "Total Expenses", value: totalExpenses, icon: TrendingDown },
    { title: "Net Balance", value: totalIncome - totalExpenses, icon: Wallet },
  ];

  const filteredTransactions = transactions
    .filter((t) => {
      const query = search.toLowerCase();

      return (
        (t.description.toLowerCase().includes(query) ||
          categoryName(t.category_id).toLowerCase().includes(query)) &&
        (filter === "all" || t.type === filter)
      );
    })
    .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));

  if (loading) return <p>Loading transactions...</p>;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">
            Manage and track your income and expenses.
          </p>
        </div>

        <Button onClick={openAddDialog}>
          <Plus className="h-4 w-4" /> Add Transaction
        </Button>
      </div>

      {error && !dialogOpen && deleteId === null && (
        <p className="text-red-600">{error}</p>
      )}

      {/* Financial totals */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-white">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatMoney(stat.value)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transaction history */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            View, search, edit and manage your financial records.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border bg-white px-3"
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center">
                    No transactions found.
                  </TableCell>
                </TableRow>
              )}

              {filteredTransactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.description}</TableCell>
                  <TableCell>{categoryName(t.category_id)}</TableCell>
                  <TableCell>{t.transaction_date}</TableCell>

                  <TableCell>
                    <Badge variant="secondary">{t.type}</Badge>
                  </TableCell>

                  <TableCell className={
                    t.type === "income" ? "text-green-600" : "text-red-600"
                  }>
                    {t.type === "income" ? "+" : "-"}
                    {formatMoney(Number(t.amount))}
                  </TableCell>

                  <TableCell>
                    <Button variant="ghost" size="icon"
                      onClick={() => openEditDialog(t)}
                      aria-label="Edit transaction">
                      <Pencil className="h-4 w-4" />
                    </Button>

                    <Button variant="ghost" size="icon"
                      onClick={() => {
                        setError("");
                        setDeleteId(t.id);
                      }}
                      aria-label="Delete transaction">
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <p className="text-sm text-muted-foreground">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>
        </CardContent>
      </Card>

      {/* Add and edit form */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Transaction" : "Add Transaction"}
            </DialogTitle>
            <DialogDescription>
              Enter your income or expense information.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <Label>Transaction name</Label>
            <Input value={name} maxLength={100}
              onChange={(e) => setName(e.target.value)} required />

            <Label>Transaction type</Label>
            <select value={type}
              onChange={(e) => {
                setType(e.target.value as "income" | "expense");
                setCategory("");
              }}
              className="w-full rounded-lg border bg-white p-2">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <Label>Category</Label>
            <select value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border bg-white p-2" required>
              <option value="">Select category</option>
              {categories.filter((c) => c.type === type).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <Label>Amount ($)</Label>
            <Input type="number" min="0.01" max="1000000" step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)} required />

            <Label>Date</Label>
            <Input type="date" value={date}
              onChange={(e) => setDate(e.target.value)} required />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <DialogFooter>
              <Button type="button" variant="outline"
                onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Transaction"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Transaction?</DialogTitle>
            <DialogDescription>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {error && <p className="text-red-600">{error}</p>}

          <DialogFooter>
            <Button variant="outline"
              onClick={() => setDeleteId(null)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="destructive"
              onClick={handleDelete} disabled={saving}>
              Delete Transaction
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}