import { createSupabaseAnonClient } from "@/lib/supabase";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Email confirmation is not configured" }, { status: 503 });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, "");
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback?next=/signup/confirmed` },
  });
  if (error) {
    return Response.json({ error: "Unable to resend confirmation" }, { status: 400 });
  }

  return Response.json({
    success: true,
    message: "If an account exists for this email, a confirmation link has been sent.",
  });
}
