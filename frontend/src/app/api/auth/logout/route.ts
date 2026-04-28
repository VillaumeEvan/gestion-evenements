import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8081";

export async function POST() {
  try {
    await fetch(`${BACKEND}/api/auth/logout`, { method: "POST" });
  } catch {
    // on efface le cookie côté Next.js même si le backend est injoignable
  }

  const response = NextResponse.json({ message: "Déconnecté avec succès." });
  response.cookies.set("token", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
