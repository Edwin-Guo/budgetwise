
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Manages personal savings goals in BudgetWise.
 * It accepts goal names, target amounts, deadlines, and contributions.
 * It validates and processes goal creation, updates, and deletions.
 * It calculates savings progress and remaining target amounts.
 * It displays savings summaries using responsive shadcn components.
 * 
 * Modified: Edwin Guo
 * Date: December 8, 2026
 * Now connects the saving goals page to the database through api routes.
 * Date no longer optional as schema did not accept null
 */

"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  PiggyBank,
  Target,
  TrendingUp,
  ShieldCheck,
  Plane,
  CheckCircle,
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
import { authFetch } from "@/lib/authFetch";

// Savings goal data structure
type SavingsGoal = {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
};

// Format financial values
function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

function formatDate(date: string) {
  if (!date) return "No deadline";

  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-CA",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}

export default function SavingsPage() {
  // Savings goal state
  const [goals, setGoals] =
    useState<SavingsGoal[]>([]);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [deleteId, setDeleteId] =
    useState<number | null>(null);

  const [contributionId, setContributionId] =
    useState<number | null>(null);

  // Goal form state
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  // Contribution form state
  const [contribution, setContribution] = useState("");
  const [contributionError, setContributionError] =
    useState("");


  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  
  // Calculate savings summaries
  const totalSaved = goals.reduce(
    (total, goal) => total + goal.current_amount,
    0
  );

  const totalTarget = goals.reduce(
    (total, goal) => total + goal.target_amount,
    0
  );

  const completedGoals = goals.filter(
    (goal) => goal.current_amount >= goal.target_amount
  ).length;

  const activeGoals = goals.length - completedGoals;
  // Runs when the page loads
  useEffect(() => {
    // Tries to load the saving goals
    const load = async () => {
      try {
        const goalRes = await authFetch("/api/saving-goals");

        if (!goalRes.ok) {
          setLoadError("Could not load savings goals.");
          setLoading(false);
          return;
        }
        
        const goalRows = await goalRes.json();
        setGoals(goalRows);
      } catch {
        setLoadError("Could not load savings goals.");
      }
      setLoading(false);
    };
    load();
  }, []);

  // Open a new goal form
  function openAddDialog() {
    setEditingId(null);
    setName("");
    setTarget("");
    setSaved("0");
    setDeadline("");
    setError("");
    setDialogOpen(true);
  }

  // Load an existing savings goal
  function openEditDialog(goal: SavingsGoal) {
    setEditingId(goal.id);
    setName(goal.name);
    setTarget(goal.target_amount.toString());
    setSaved(goal.current_amount.toString());
    setDeadline(goal.target_date);
    setError("");
    setDialogOpen(true);
  }

  // Create or update a savings goal
  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const targetAmount = Number(target);
    const savedAmount = Number(saved);

    if (
      !name.trim() ||
      !deadline ||
      !Number.isFinite(targetAmount) ||
      targetAmount < 0.01 ||
      !Number.isFinite(savedAmount) ||
      savedAmount < 0
    ) {
      setError("Please enter valid savings goal information.");
      return;
    }

    const body = {
      name: name.trim(),
      target_amount: Math.round(targetAmount * 100) / 100,
      current_amount: Math.round(savedAmount * 100) / 100,
      target_date: deadline,
    };
    const response = await authFetch(
      // Checks to see if there's an id to the element being edited, if not then it's adding 
      editingId !== null ? "/api/saving-goals/" + editingId : "/api/saving-goals",
      {
        method: editingId !== null ? "PUT" : "POST",
        body: JSON.stringify(body),
      }
    );
    
    if (!response.ok) {
      const result = await response.json();
      setError(result.error ?? "Could not save savings goal.");
      return;
    }
    
    const savedGoal: SavingsGoal = await response.json();

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((item) =>
          item.id === editingId ? savedGoal : item
        )
      );
    } else {
      setGoals((previous) => [...previous, savedGoal]);
    }

    setDialogOpen(false);
    setError("");
  }

  // Open savings contribution dialog
  function openContributionDialog(id: number) {
    setContributionId(id);
    setContribution("");
    setContributionError("");
  }

  // Add a contribution to a savings goal
  async function handleContribution(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (contributionId === null) return;
    if (!selectedGoal) return;
    const amount = Number(contribution);
    const newTotal = Math.round((selectedGoal.current_amount + amount) * 100) / 100;

    if (!Number.isFinite(amount) || amount < 0.01) {
      setContributionError("Enter a valid savings amount.");
      return;
    }
    // Adds to the saved budget amount
    const response = await authFetch( 
      "/api/saving-goals/" + contributionId,
      {
        method: "PATCH",
        body: JSON.stringify({current_amount: newTotal}),
      }
    ); 
    if (!response.ok) {
      const result = await response.json();
      setContributionError(result.error ?? "Could not save contribution.");
      return;
    }

    const updated: SavingsGoal = await response.json();

    setGoals((previous) =>
      previous.map((goal) => (goal.id === contributionId ? updated : goal))
    );

    setContributionId(null);
  }

  // Delete a savings goal
  async function handleDelete() {

    if (deleteId === null) return;
    // Attempts to delete the savings goal based on the id
    const response = await authFetch(
      "/api/saving-goals/" + deleteId,
      {
        method: "DELETE",
      }
    );
    if (!response.ok) {
      const result = await response.json();
      setLoadError(result.error ?? "Could not delete saving goal.");
      setDeleteId(null);
      return;
    }

    setGoals((previous) =>
      previous.filter((goal) => goal.id !== deleteId)
    );

    setDeleteId(null);
  }

  const selectedGoal = goals.find(
    (goal) => goal.id === contributionId
  );

  // Summary card information
  const stats = [
    {
      title: "Total Saved",
      value: formatMoney(totalSaved),
      icon: PiggyBank,
      color: "text-primary",
      background: "bg-emerald-100",
    },
    {
      title: "Total Target",
      value: formatMoney(totalTarget),
      icon: Target,
      color: "text-blue-600",
      background: "bg-blue-100",
    },
    {
      title: "Active Goals",
      value: activeGoals.toString(),
      icon: TrendingUp,
      color: "text-primary",
      background: "bg-emerald-100",
    },
    {
      title: "Completed Goals",
      value: completedGoals.toString(),
      icon: CheckCircle,
      color: "text-emerald-600",
      background: "bg-emerald-100",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Savings Goals
          </h1>

          <p className="mt-2 text-muted-foreground">
            Save for what matters most to you.
          </p>
        </div>

        <Button onClick={openAddDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Goal
        </Button>

      </div>

      {/* Loading message and error message if exists */}
      {loading && (
        <p role="status" className="text-center text-sm text-muted-foreground">
          Loading saving goals...
        </p>
      )}

      {loadError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {loadError}
        </p>
      )}

      {/* Savings summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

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
                  {stat.value}
                </p>
              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Goals section heading */}
      <div>
        <h2 className="text-xl font-semibold">
          Your Savings Goals
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Create targets and track your savings progress.
        </p>
      </div>

      {/* Empty state */}
      {goals.length === 0 && (
        <Card className="bg-white">

          <CardContent className="flex flex-col items-center py-16 text-center">

            <div className="mb-4 rounded-full bg-emerald-100 p-4">
              <PiggyBank className="h-8 w-8 text-primary" />
            </div>

            <h3 className="text-lg font-semibold">
              No savings goals yet
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Create your first goal and start saving today.
            </p>

            <Button onClick={openAddDialog} className="mt-5">
              <Plus className="mr-2 h-4 w-4" />
              Create Goal
            </Button>

          </CardContent>

        </Card>
      )}

      {/* Savings goal cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {goals.map((goal) => {
          const percentage = Math.round(
            (goal.current_amount / goal.target_amount) * 100
          );

          const remaining = Math.max(
            goal.target_amount - goal.current_amount,
            0
          );

          const completed = goal.current_amount >= goal.target_amount;

          const Icon = goal.name.toLowerCase().includes("emergency")
            ? ShieldCheck
            : goal.name.toLowerCase().includes("vacation")
            ? Plane
            : PiggyBank;

          return (
            <Card key={goal.id} className="bg-white">

              <CardHeader>

                <div className="flex items-center justify-between gap-2">

                  <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-emerald-100 p-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                      <CardTitle className="text-base">
                        {goal.name}
                      </CardTitle>

                      <CardDescription>
                        Personal savings goal
                      </CardDescription>
                    </div>

                  </div>

                  <div className="flex gap-1">

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${goal.name}`}
                      onClick={() => openEditDialog(goal)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:bg-red-50"
                      aria-label={`Delete ${goal.name}`}
                      onClick={() => setDeleteId(goal.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                  </div>

                </div>

              </CardHeader>

              <CardContent className="space-y-5">

                {/* Savings amounts */}
                <div>

                  <p className="text-3xl font-bold text-primary">
                    {formatMoney(goal.current_amount)}
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    of {formatMoney(goal.target_amount)} target
                  </p>

                </div>

                {/* Savings progress */}
                <div className="space-y-2">

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Savings progress
                    </span>

                    <span className="font-semibold text-primary">
                      {percentage}%
                    </span>
                  </div>

                  <Progress value={Math.min(percentage, 100)} />

                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">

                  <p className="text-sm font-medium text-primary">
                    {formatMoney(remaining)} remaining
                  </p>

                  {completed ? (
                    <Badge className="bg-emerald-100 text-emerald-700">
                      Completed
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      In Progress
                    </Badge>
                  )}

                </div>

                {/* Target deadline */}
                <div className="rounded-lg bg-muted p-3">

                  <p className="text-xs text-muted-foreground">
                    Target date
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    {formatDate(goal.target_date)}
                  </p>

                </div>

                {/* Add savings button */}
                <Button
                  className="w-full gap-2"
                  onClick={() => openContributionDialog(goal.id)}
                >
                  <Plus className="h-4 w-4" />
                  Add Savings
                </Button>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* Create and edit savings goal dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              {editingId !== null
                ? "Edit Savings Goal"
                : "Create Savings Goal"}
            </DialogTitle>

            <DialogDescription>
              Set a personal financial target.
            </DialogDescription>

          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">

            <div className="space-y-2">

              <Label htmlFor="goalName">
                Goal name
              </Label>

              <Input
                id="goalName"
                placeholder="e.g. Emergency Fund"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

            </div>

            <div className="space-y-2">

              <Label htmlFor="targetAmount">
                Target amount ($)
              </Label>

              <Input
                id="targetAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="2000"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                required
              />

            </div>

            <div className="space-y-2">

              <Label htmlFor="savedAmount">
                Amount already saved ($)
              </Label>

              <Input
                id="savedAmount"
                type="number"
                min="0"
                step="0.01"
                value={saved}
                onChange={(e) => setSaved(e.target.value)}
                required
              />

            </div>

            <div className="space-y-2">

              <Label htmlFor="deadline">
                Target date
              </Label>

              <Input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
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
                  : "Create Goal"}
              </Button>

            </DialogFooter>

          </form>

        </DialogContent>

      </Dialog>

      {/* Add savings contribution dialog */}
      <Dialog
        open={contributionId !== null}
        onOpenChange={(open) => {
          if (!open) setContributionId(null);
        }}
      >

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              Add Savings
            </DialogTitle>

            <DialogDescription>
              Add a contribution to {selectedGoal?.name}.
            </DialogDescription>

          </DialogHeader>

          <form onSubmit={handleContribution} className="space-y-4">

            <div className="space-y-2">

              <Label htmlFor="contribution">
                Contribution amount ($)
              </Label>

              <Input
                id="contribution"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="100.00"
                value={contribution}
                onChange={(e) => setContribution(e.target.value)}
                required
              />

            </div>

            {contributionError && (
              <p role="alert" className="text-sm text-red-600">
                {contributionError}
              </p>
            )}

            <DialogFooter>

              <Button
                type="button"
                variant="outline"
                onClick={() => setContributionId(null)}
              >
                Cancel
              </Button>

              <Button type="submit">
                Add Savings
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
              Delete Savings Goal?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to remove this savings goal?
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
              Delete Goal
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  );
}
