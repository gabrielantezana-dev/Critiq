import { cookies } from "next/headers";
import { createSupabaseAnonClient } from "@/lib/supabase";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  const refreshToken = typeof body.refreshToken === "string" ? body.refreshToken : "";
  if (!accessToken || !refreshToken) {
    return Response.json({ error: "Confirmation link is missing session details" }, { status: 400 });
  }

  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }

  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user || !data.user.email_confirmed_at) {
    return Response.json({ error: "This confirmation link is invalid or has expired" }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set("critiq_access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
  cookieStore.set("critiq_refresh_token", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return Response.json({ success: true });
}
