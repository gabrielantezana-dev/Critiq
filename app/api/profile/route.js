import { cookies } from "next/headers";
import { createSupabaseAnonClient, createSupabaseAdminClient } from "@/lib/supabase";

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("critiq_access_token")?.value;
  if (!accessToken) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const auth = createSupabaseAnonClient();
  if (!auth) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }

  const { data: authData, error: authError } = await auth.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }
  if (!authData.user.email_confirmed_at) {
    return Response.json({ error: "Confirm your email before accessing your profile." }, { status: 403 });
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return Response.json({ error: "Database is not configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("Reviews")
    .select("id,title,content,rating,company,category,created_at")
    .eq("auth_user_id", authData.user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return Response.json({ error: "Unable to load your reviews" }, { status: 500 });
  }

  return Response.json(data || []);
}

export async function PATCH(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("critiq_access_token")?.value;
  const refreshToken = cookieStore.get("critiq_refresh_token")?.value;
  if (!accessToken || !refreshToken) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (sessionError) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }
  if (!authData.user.email_confirmed_at) {
    return Response.json({ error: "Confirm your email before changing your settings." }, { status: 403 });
  }
  const updates = {};
  if (typeof body.username === "string") {
    const username = body.username.trim();
    if (username.length < 2 || username.length > 40) {
      return Response.json({ error: "Username must be between 2 and 40 characters" }, { status: 400 });
    }
    updates.data = { username };
  }
  if (typeof body.password === "string" && body.password.length > 0) {
    if (body.password.length < 8) {
      return Response.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    updates.password = body.password;
  }

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: "No changes provided" }, { status: 400 });
  }

  const { data, error } = await supabase.auth.updateUser(updates);
  if (error) {
    return Response.json({ error: "Unable to update profile" }, { status: 400 });
  }

  return Response.json({
    success: true,
    username: data.user.user_metadata?.username || authData.user.user_metadata?.username,
  });
}
