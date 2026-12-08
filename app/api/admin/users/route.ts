/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  GET /api/admin/users lists every account for the administrator page.
 *  authenticate(request, true) rejects visitors who are not logged in (401)
 *  and logged-in users who are not administrators (403).
 *  It reads all profiles, which the admin Row Level Security policy allows.
 *  It also counts each user's transactions and returns one list of accounts as JSON.
 */
import { authenticate } from "@/lib/authServer";

export const GET = async (request: Request) => {
  const auth = await authenticate(request, true);
  if (!auth.ok) {
    return auth.response;
  }

  // Run both queries at the same time instead of one after the other
  const [profilesResult, transactionsResult] = await Promise.all([
    auth.client
      .from("profiles")
      .select("id, full_name, email, role, status, created_at")
      .order("created_at"),
    // Only the owner id is needed to count rows per user
    auth.client.from("transactions").select("user_id").limit(10000),
  ]);

  if (profilesResult.error) {
    return Response.json({ error: profilesResult.error.message }, { status: 500 });
  }
  if (transactionsResult.error) {
    return Response.json({ error: transactionsResult.error.message }, { status: 500 });
  }

  // Count transactions per user
  const counts = new Map<string, number>();
  for (const row of transactionsResult.data) {
    counts.set(row.user_id, (counts.get(row.user_id) ?? 0) + 1);
  }

  const users = profilesResult.data.map((profile) => ({
    id: profile.id,
    name: profile.full_name ?? "Unnamed user",
    email: profile.email ?? "",
    role: profile.role,
    status: profile.status ?? "active",
    joined: profile.created_at.slice(0, 10),
    transactions: counts.get(profile.id) ?? 0,
  }));

  return Response.json(users);
};
