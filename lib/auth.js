import crypto from "node:crypto";

export function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function sessionCookie(userId) {
  return `session=${userId}; HttpOnly; Path=/; Max-Age=3600; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}