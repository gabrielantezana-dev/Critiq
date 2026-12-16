import { cookies } from "next/headers";
import { createSupabaseAnonClient } from "@/lib/supabase";

export async function PATCH(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 8 || password.length > 128) {
    return Response.json({ error: "Password must be between 8 and 128 characters." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("critiq_access_token")?.value;
  const refreshToken = cookieStore.get("critiq_refresh_token")?.value;
  if (!accessToken || !refreshToken) {
    return Response.json({ error: "This reset link has expired. Request a new one." }, { status: 401 });
  }

  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Authentication is not configured." }, { status: 503 });
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (sessionError) {
    return Response.json({ error: "This reset link has expired. Request a new one." }, { status: 401 });
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return Response.json({ error: "Unable to update your password. Request a new reset link." }, { status: 400 });
  }

  cookieStore.delete("critiq_access_token");
  cookieStore.delete("critiq_refresh_token");
  return Response.json({ success: true });
}
