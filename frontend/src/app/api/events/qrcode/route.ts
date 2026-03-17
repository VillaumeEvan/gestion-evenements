import { NextRequest, NextResponse } from "next/server"
import QRCode from "qrcode"
import { sendQRCodeEmail } from "@/lib/mailer"

interface GenerateQRCodeRequest {
  userId: string
  eventId: string
  userName: string
  userEmail: string
}

export async function POST(request: NextRequest) {
  try {
    const { userId, eventId, userName, userEmail }: GenerateQRCodeRequest =
      await request.json()

    if (!userId || !eventId || !userName || !userEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Generate unique ticket code
    const timestamp = Date.now()
    const ticketCode = `EVENT-${eventId}-USER-${userId}-${timestamp}`

    // Generate QR code as data URL (PNG image)
    const qrCodeDataUrl = await QRCode.toDataURL(ticketCode, {
      errorCorrectionLevel: "H",
      type: "image/png",
      width: 300,
      margin: 2,
    })

    // Send email with QR code
    try {
      await sendQRCodeEmail({
        email: userEmail,
        name: userName,
        eventId,
        ticketCode,
        qrCodeDataUrl,
      })
    } catch (emailError) {
      console.warn("Email sending failed, but QR code was generated:", emailError)
      // Don't fail the whole request if email fails
    }

    return NextResponse.json({
      success: true,
      ticketCode,
      qrCode: qrCodeDataUrl,
      eventId,
      userName,
      userEmail,
      message: "QR code generated successfully",
    })
  } catch (error) {
    console.error("Error generating QR code:", error)
    return NextResponse.json(
      {
        error: "Failed to generate QR code",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
