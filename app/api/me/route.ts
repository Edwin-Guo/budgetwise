/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  GET /api/me returns the profile of the user who sent the request.
 *  It needs a valid Bearer token, which authenticate() checks first.
 *  It reads the user's own row from the profiles table through Row Level Security.
 *  It responds with the id, name, email, role and status as JSON.
 *  The load test also uses it as a light authenticated request.
 */
import { authenticate } from "@/lib/authServer";

export const GET = async (request: Request) => {
  const auth = await authenticate(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { data, error } = await auth.client
    .from("profiles")
    .select("id, full_name, email, role, status")
    .eq("id", auth.userId)
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json(data);
};
