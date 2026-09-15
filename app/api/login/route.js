import { getSupabase } from "@/lib/supabase";
import { hashPassword, sessionCookie } from "@/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();
  if (!email || !password) return Response.json({ error: "Email and password are required" }, { status: 400 });

  const { data: user } = await getSupabase()
    .from("user_base")
    .select("id, email, username")
    .eq("email", email.toLowerCase())
    .eq("password", hashPassword(password))
    .maybeSingle();

  if (!user) return Response.json({ error: "Invalid email or password" }, { status: 401 });

  return new Response(JSON.stringify({ success: true, userId: user.id }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": sessionCookie(user.id) },
  });
}