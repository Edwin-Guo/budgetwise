/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Server-side helper that every protected API route calls first.
 *  It reads the Bearer token from the request and asks Supabase who the user is.
 *  It then loads the user's role and status from the profiles table.
 *  It returns a Supabase client that acts as that user, so Row Level Security applies,
 *  or a ready-made 401 (not logged in) or 403 (suspended or not an admin) response.
 */
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type Role = "user" | "admin";

export type AuthSuccess = {
  ok: true;
  client: SupabaseClient;
  userId: string;
  role: Role;
};

export type AuthFailure = { ok: false; response: Response };

export const authenticate = async (
  request: Request,
  requireAdmin = false
): Promise<AuthSuccess | AuthFailure> => {
  // Pull the token out of "Authorization: Bearer <token>"
  const header = request.headers.get("Authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    return fail("You must be logged in.", 401);
  }

  // A client that sends the user's token, so database policies see auth.uid()
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: { headers: { Authorization: "Bearer " + token } },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );

  // Supabase checks the token signature and expiry for us
  const { data: userData, error: userError } = await client.auth.getUser(token);
  if (userError || !userData.user) {
    return fail("Your session has expired. Please log in again.", 401);
  }

  // Role and status come from the database, never from the browser
  const { data: profile, error: profileError } = await client
    .from("profiles")
    .select("role, status")
    .eq("id", userData.user.id)
    .single();
  if (profileError || !profile) {
    return fail("Profile not found.", 403);
  }
  if (profile.status === "suspended") {
    return fail("This account has been suspended.", 403);
  }
  if (requireAdmin && profile.role !== "admin") {
    return fail("Administrator access required.", 403);
  }

  return {
    ok: true,
    client,
    userId: userData.user.id,
    role: profile.role as Role,
  };
};

const fail = (message: string, status: number): AuthFailure => ({
  ok: false,
  response: Response.json({ error: message }, { status }),
});
