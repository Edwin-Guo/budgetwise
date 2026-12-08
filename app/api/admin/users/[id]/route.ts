/*
 * Name: Edwin Guo 
 * Date: December 7, 2026
 * Description:
 *  PATCH /api/admin/users/:id suspends or restores one account.
 *  The body must be JSON like { "status": "suspended" } and is checked with zod.
 *  Only administrators pass authenticate(request, true).
 *  Administrator accounts cannot be suspended, so nobody locks themselves out.
 *  It updates the profiles row and returns the updated account as JSON.
 */
import { authenticate } from "@/lib/authServer";
import { accountStatusSchema } from "@/schemas/adminUser";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export const PATCH = async (request: Request, { params }: RouteProps) => {
  const auth = await authenticate(request, true);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await params;

  // Check the request body before touching the database
  const body = await request.json().catch(() => null);
  const result = accountStatusSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ error: result.error.issues[0].message }, { status: 400 });
  }

  // Find the target account so we can protect administrators
  const { data: target, error: findError } = await auth.client
    .from("profiles")
    .select("id, role")
    .eq("id", id)
    .maybeSingle();
  if (findError) {
    return Response.json({ error: findError.message }, { status: 500 });
  }
  if (!target) {
    return Response.json({ error: "No account with that id." }, { status: 404 });
  }
  if (target.role === "admin") {
    return Response.json(
      { error: "Administrator accounts cannot be suspended." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.client
    .from("profiles")
    .update({ status: result.data.status })
    .eq("id", id)
    .select("id, status")
    .single();
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};
