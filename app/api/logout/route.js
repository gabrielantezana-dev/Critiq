import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("critiq_access_token");
  cookieStore.delete("critiq_refresh_token");
  return Response.json({ success: true });
}
