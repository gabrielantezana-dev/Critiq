export async function POST() {
  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": "session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax" },
  });
}