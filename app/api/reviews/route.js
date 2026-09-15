import { getSupabase } from "@/lib/supabase";

export async function GET(req) {
  const company = new URL(req.url).searchParams.get("company");
  let query = getSupabase().from("Reviews").select("*").order("created_at", { ascending: false });
  if (company) query = query.eq("company", company);
  const { data, error } = await query;
  if (error) return Response.json({ error: "Failed to fetch reviews" }, { status: 500 });
  return Response.json(data);
}

export async function POST(req) {
  const session = req.cookies.get("session")?.value;
  if (!session) return Response.json({ error: "You must be logged in to write a review" }, { status: 401 });
  const { title, content, rating, company, category } = await req.json();
  if (!title || !content || !company || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return Response.json({ error: "Title, content, company, and a rating from 1 to 5 are required" }, { status: 400 });
  }
  const { data, error } = await getSupabase().from("Reviews").insert([{ title, content, rating: Number(rating), company, category: category || "general", user_id: Number(session) }]).select().single();
  if (error) return Response.json({ error: "Unable to save review" }, { status: 500 });
  return Response.json(data, { status: 201 });
}