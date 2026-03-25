import { NextRequest, NextResponse } from "next/server";
import { transporter } from "@/lib/mailer";
import { saveOtp } from "@/lib/otp-store";

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Email invalide" }, { status: 400 });
    }

    const code = generateOtp();
    saveOtp(email, code);

    await transporter.sendMail({
      from: `"no-reply-EventFlow@mif10.fr" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Votre code de vérification",
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: auto; padding: 24px;">
          <h2>Vérifiez votre e-mail</h2>
          <p>Votre code de vérification est :</p>
          <div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #333; margin: 24px 0;">
            ${code}
          </div>
          <p style="color: #888;">Ce code expire dans <strong>10 minutes</strong>.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur envoi OTP:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}