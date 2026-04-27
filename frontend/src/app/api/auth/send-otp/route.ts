import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { transporter } from "@/lib/mailer";
import { saveOtp } from "@/lib/otp-store";

function generateOtp(): string {
  return randomInt(100000, 1000000).toString();
}

function isValidEmail(email: unknown): email is string {
  if (typeof email !== "string") return false;

  const trimmedEmail = email.trim();

  if (trimmedEmail.length < 3 || trimmedEmail.length > 254) return false;
  if (trimmedEmail.includes(" ")) return false;

  const atIndex = trimmedEmail.indexOf("@");
  const lastDotIndex = trimmedEmail.lastIndexOf(".");

  return atIndex > 0 && lastDotIndex > atIndex + 1 && lastDotIndex < trimmedEmail.length - 1;
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Email invalide" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const code = generateOtp();

    saveOtp(normalizedEmail, code);

    await transporter.sendMail({
      from: `"no-reply-EventFlow@mif10.fr" <${process.env.GMAIL_USER}>`,
      to: normalizedEmail,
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