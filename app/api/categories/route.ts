import { supabaseAs } from "@/lib/supabase";
import { categorySchema } from "@/schemas/category";

export const GET = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("categories")
    .select("*")
    .order("id");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};

export const POST = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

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
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
};