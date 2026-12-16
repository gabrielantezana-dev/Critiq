import { cookies } from "next/headers";
import { createSupabaseAnonClient } from "@/lib/supabase";

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("critiq_access_token")?.value;
  if (!accessToken) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return Response.json({ error: "Authentication is not configured" }, { status: 503 });
  }

  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (!data.user.email_confirmed_at) {
    return Response.json({ error: "Confirm your email before continuing." }, { status: 403 });
  }

  return Response.json({
    id: data.user.id,
    email: data.user.email,
    username: data.user.user_metadata?.username || data.user.email?.split("@")[0] || "User",
    createdAt: data.user.created_at,
    emailConfirmed: true,
  });
}
