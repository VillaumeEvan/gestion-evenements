import { NextRequest, NextResponse } from "next/server";
import { verifyOtp } from "@/lib/otp-store";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
    }

    const isValid = verifyOtp(email, code);

    if (!isValid) {
      return NextResponse.json(
        { error: "Code invalide ou expiré" },
        { status: 401 }
      );
    }

    // ✅ Ici tu peux créer ta session / JWT / cookie
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur vérification OTP:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}