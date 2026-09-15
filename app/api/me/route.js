import { getSupabase } from "@/lib/supabase";

export async function GET(req) {
  const session = req.cookies.get("session")?.value;
  if (!session) return Response.json({ error: "Not authenticated" }, { status: 401 });

  const supabase = getSupabase();
  const { data: user } = await supabase.from("user_base").select("id, email, username").eq("id", Number(session)).maybeSingle();
  if (!user) return Response.json({ error: "Invalid session" }, { status: 401 });
  const { data: reviews } = await supabase.from("Reviews").select("id, title, content, rating, company, category, created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  return Response.json({ ...user, reviews: reviews || [] });
}