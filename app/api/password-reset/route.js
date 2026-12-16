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
    return Response.json({ error: "Password reset is not configured" }, { status: 503 });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, "");
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/password/reset`,
  });
  if (error) {
    return Response.json({ error: "Unable to send a reset email. Please try again later." }, { status: 503 });
  }

  return Response.json({
    success: true,
    message: "If an account exists for this email, a reset link has been sent.",
  });
}
