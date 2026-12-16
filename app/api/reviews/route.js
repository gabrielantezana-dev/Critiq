import { cookies } from "next/headers";
import { createSupabaseAnonClient, createSupabaseAdminClient } from "@/lib/supabase";

export async function GET(req) {
  const supabase = createSupabaseAdminClient() || createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Database is not configured" }, { status: 503 });
  }

  const company = new URL(req.url).searchParams.get("company")?.trim().slice(0, 120);
  let query = supabase
    .from("Reviews")
    .select("id,title,content,rating,company,category,username,created_at")
    .order("created_at", { ascending: false });

  if (company) query = query.eq("company", company);

  const { data, error } = await query.limit(100);
  if (error) {
    return Response.json({ error: "Unable to load reviews" }, { status: 500 });
  }

  return Response.json(data || []);
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("critiq_access_token")?.value;
  if (!accessToken) {
    return Response.json({ error: "You must log in to post a review" }, { status: 401 });
  }

  const auth = createSupabaseAnonClient();
  if (!auth) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }
  const { data: authData, error: authError } = await auth.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return Response.json({ error: "You must log in to post a review" }, { status: 401 });
  }
  if (!authData.user.email_confirmed_at) {
    return Response.json({ error: "Confirm your email before publishing reviews." }, { status: 403 });
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim().slice(0, 40) : "general";
  const rating = Number(body.rating);

  if (title.length < 3 || title.length > 120) {
    return Response.json({ error: "Review title must be between 3 and 120 characters" }, { status: 400 });
  }
  if (content.length < 10 || content.length > 3000) {
    return Response.json({ error: "Review must be between 10 and 3000 characters" }, { status: 400 });
  }
  if (!company || company.length > 120) {
    return Response.json({ error: "A valid place name is required" }, { status: 400 });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return Response.json({ error: "Database is not configured" }, { status: 503 });
  }

  const username = authData.user.user_metadata?.username || authData.user.email?.split("@")[0] || "Anonymous";
  const { data, error } = await supabase
    .from("Reviews")
    .insert([{
      title,
      content,
      rating,
      company,
      category,
      username,
      auth_user_id: authData.user.id,
      created_at: new Date().toISOString(),
    }])
    .select()
    .single();

  if (error) {
    return Response.json({ error: "Unable to publish review" }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
}
