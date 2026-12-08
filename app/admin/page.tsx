
/*
 * Developer: Stephanie Marquez
 * Date: December 7, 2026
 * Description: Displays the BudgetWise administrator dashboard.
 * It loads user accounts from the admin API (/api/admin/users) on page load.
 * It filters users by name, email, and account status.
 * It suspends and restores accounts by sending PATCH requests to the API.
 * It displays administrative summaries using shadcn components.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authFetch } from "@/lib/authFetch";
import { useAuth } from "@/components/AuthProvider";

import {
  ShieldCheck,
  Users,
  UserCheck,
  UserX,
  ArrowLeftRight,
  Search,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

// User account data structure
type UserAccount = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  joined: string;
  transactions: number;
};

export default function AdminPage() {
  // User management state
  const router = useRouter();
  const { signOut } = useAuth();

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedUser, setSelectedUser] =
    useState<UserAccount | null>(null);

  // Load every account from the admin API when the page opens
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await authFetch("/api/admin/users");
        if (!response.ok) {
          const body = await response.json();
          setLoadError(body.error ?? "Could not load accounts.");
        } else {
          setUsers(await response.json());
        }
      } catch {
        setLoadError("Could not reach the server.");
      }
      setLoading(false);
    };
    loadUsers();
  }, []);

  // Log out and return to the login page
  const handleLogout = async () => {
    await signOut();
    router.push("/login");
  };

  // Calculate administrative summaries
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.status === "active"
  ).length;

  const suspendedUsers = users.filter(
    (user) => user.status === "suspended"
  ).length;

  const totalTransactions = users.reduce(
    (total, user) => total + user.transactions,
    0
  );

  // Search and filter user accounts
  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query);

    const matchesFilter =
      filter === "all" || user.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Suspend or restore the selected account through the API
  async function handleStatusChange() {
    if (!selectedUser || selectedUser.role === "admin") {
      return;
    }

    const newStatus =
      selectedUser.status === "active" ? "suspended" : "active";

    const response = await authFetch("/api/admin/users/" + selectedUser.id, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    });

    if (response.ok) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === selectedUser.id
            ? { ...user, status: newStatus }
            : user
        )
      );
    } else {
      const body = await response.json();
      setLoadError(body.error ?? "Could not update the account.");
    }

    setSelectedUser(null);
  }

  const stats = [
    {
      title: "Total Accounts",
      value: totalUsers,
      icon: Users,
      color: "text-primary",
      background: "bg-emerald-100",
    },
    {
      title: "Active Accounts",
      value: activeUsers,
      icon: UserCheck,
      color: "text-emerald-600",
      background: "bg-emerald-100",
    },
    {
      title: "Suspended Accounts",
      value: suspendedUsers,
      icon: UserX,
      color: "text-red-600",
      background: "bg-red-100",
    },
    {
      title: "Total Transactions",
      value: totalTransactions,
      icon: ArrowLeftRight,
      color: "text-blue-600",
      background: "bg-blue-100",
    },
  ];

  return (
    <div className="min-h-screen bg-background">

      {/* Administrator navigation */}
      <header className="sticky top-0 z-40 border-b bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

          <Link href="/admin" className="flex items-center gap-3">

            <div className="rounded-xl bg-primary p-3 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Budget<span className="text-primary">Wise</span>
              </h2>

              <p className="text-xs text-muted-foreground">
                Administrator Portal
              </p>
            </div>

          </Link>

          <div className="flex items-center gap-4">

            <Badge variant="secondary">
              Administrator
            </Badge>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-600 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>

          </div>

        </div>

      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 md:px-6">

        {/* Dashboard heading */}
        <div>

          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              Admin Dashboard
            </h1>

          </div>

          <p className="mt-2 text-muted-foreground">
            Manage users and monitor application activity.
          </p>

        </div>

        {/* Administrative summary cards */}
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
                  <p className="text-3xl font-bold">
                    {stat.value}
                  </p>
                </CardContent>

              </Card>
            );
          })}

        </div>

        {/* User management table */}
        <Card className="bg-white">

          <CardHeader>

            <CardTitle>User Management</CardTitle>

            <CardDescription>
              View and manage registered BudgetWise accounts.
            </CardDescription>

          </CardHeader>

          <CardContent className="space-y-6">

            {/* Search and filter */}
            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">

                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search users"
                  className="pl-10"
                />

              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filter account status"
                className="rounded-lg border bg-white px-4 py-2 text-sm"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>

            </div>

            {/* Registered accounts */}
            <div className="overflow-x-auto">

              <Table>

                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Transactions</TableHead>
                    <TableHead className="text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>

                  {filteredUsers.length === 0 ? (

                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-muted-foreground"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>

                  ) : (

                    filteredUsers.map((user) => (

                      <TableRow key={user.id}>

                        <TableCell>

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-primary">
                              {user.name
                                .split(" ")
                                .slice(0, 2)
                                .map((word) => word[0])
                                .join("")}
                            </div>

                            <div>

                              <p className="font-medium">
                                {user.name}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {user.email}
                              </p>

                            </div>

                          </div>

                        </TableCell>

                        <TableCell>
                          <Badge variant="secondary">
                            {user.role === "admin"
                              ? "Administrator"
                              : "User"}
                          </Badge>
                        </TableCell>

                        <TableCell>

                          <Badge
                            className={
                              user.status === "active"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }
                          >
                            {user.status === "active"
                              ? "Active"
                              : "Suspended"}
                          </Badge>

                        </TableCell>

                        <TableCell>
                          {user.joined}
                        </TableCell>

                        <TableCell>
                          {user.transactions}
                        </TableCell>

                        <TableCell className="text-right">

                          {user.role === "admin" ? (

                            <span className="text-xs text-muted-foreground">
                              Protected account
                            </span>

                          ) : (

                            <Button
                              variant="outline"
                              size="sm"
                              className={
                                user.status === "active"
                                  ? "text-red-600"
                                  : "text-primary"
                              }
                              onClick={() => setSelectedUser(user)}
                            >
                              {user.status === "active"
                                ? "Suspend"
                                : "Restore"}
                            </Button>

                          )}

                        </TableCell>

                      </TableRow>

                    ))

                  )}

                </TableBody>

              </Table>

            </div>

            <p className="text-sm text-muted-foreground">
              Showing {filteredUsers.length} of {users.length} accounts
            </p>

          </CardContent>

        </Card>

        {/* Administration and privacy information */}
        <Card className="border-emerald-200 bg-emerald-50">

          <CardContent className="flex items-start gap-4">

            <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />

            <div>
              <h3 className="font-semibold text-primary">
                Administrative Access
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                This portal is designed for account management.
                Individual transaction amounts, personal budgets,
                and savings details are not displayed here.
              </p>
            </div>

          </CardContent>

        </Card>

        {/* Status messages from the API */}
        {loading && (
          <p role="status" className="text-center text-sm text-muted-foreground">
            Loading accounts...
          </p>
        )}
        {loadError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
            {loadError}
          </p>
        )}

      </main>

      {/* Account status confirmation dialog */}
      <Dialog
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      >

        <DialogContent className="sm:max-w-md">

          <DialogHeader>

            <DialogTitle>
              {selectedUser?.status === "active"
                ? "Suspend Account?"
                : "Restore Account?"}
            </DialogTitle>

            <DialogDescription>
              Confirm the account status change for{" "}
              {selectedUser?.name}.
              Suspended users are logged out and cannot use the API.
            </DialogDescription>

          </DialogHeader>

          <DialogFooter>

            <Button
              variant="outline"
              onClick={() => setSelectedUser(null)}
            >
              Cancel
            </Button>

            <Button
              variant={
                selectedUser?.status === "active"
                  ? "destructive"
                  : "default"
              }
              onClick={handleStatusChange}
            >
              {selectedUser?.status === "active"
                ? "Suspend Account"
                : "Restore Account"}
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  );
}
