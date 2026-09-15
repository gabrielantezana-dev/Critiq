import crypto from "node:crypto";
import { getSupabase } from "@/lib/supabase";

export async function POST(req) {
  const body = await req.json();
  const { username, email, password } = body;

  if (!username || !email?.includes("@") || !password || password.length < 8) {
    return Response.json({ error: "Username, valid email, and an 8-character password are required" }, { status: 400 });
  }

  const { data, error } = await getSupabase()
    .from("user_base")
    .insert([
      {
        username,
        email: email.toLowerCase(),
        password: crypto.createHash("sha256").update(password).digest("hex"),
      }
    ])
    .select("id, username, email")
    .single();

  if (error) {
    console.error("Signup database error:", error.code, error.message);
    return Response.json({ error: error.code === "23505" ? "Email already registered" : `Database error: ${error.message}` }, { status: 500 });
  }

  return Response.json({ success: true, data }, { status: 201 });
}