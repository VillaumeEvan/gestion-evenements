import { NextResponse } from "next/server";

export async function GET() {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:8081";
  try {
    const res = await fetch(`${backendUrl}/health`, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({ proxied: true, ...data });
  } catch {
    return NextResponse.json(
      { proxied: true, ok: false, error: "Cannot reach backend" },
      { status: 502 }
    );
  }
}