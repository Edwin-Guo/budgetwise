import { supabaseAs } from "@/lib/supabase";
import { categorySchema } from "@/schemas/category";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export const PUT = async (request: Request, { params }: RouteProps) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  const {id} = await params;
  const body = await request.json();
  const result = categorySchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("categories")
    .update(result.data)
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No category of yours with that id." },
      { status: 404 }
    );
  }

  return Response.json(data[0]);
};

export const DELETE = async (request: Request, { params }: RouteProps) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  const {id} = await params;

  const { data, error } = await supabaseAs(authHeader)
    .from("categories")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No category of yours with that id." },
      { status: 404 }
    );
  }

  return Response.json({ message: "Deleted." });
};