import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export interface SendQRCodeEmailParams {
  email: string;
  name: string;
  eventId: string;
  ticketCode: string;
  qrCodeDataUrl: string;
}

export async function sendQRCodeEmail({
  email,
  name,
  eventId,
  ticketCode,
  qrCodeDataUrl,
}: SendQRCodeEmailParams) {
  try {
    // Convert data URL to buffer
    const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");
    const qrImageBuffer = Buffer.from(base64Data, "base64");

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: "Event Registration Confirmed - Your QR Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 28px;">Event Registration Confirmed</h1>
          </div>
          
          <div style="padding: 40px; background-color: #f9f9f9; border-radius: 0 0 8px 8px;">
            <p style="color: #333; font-size: 16px;">Hi <strong>${name}</strong>,</p>
            
            <p style="color: #666; line-height: 1.6;">
              Your registration for the event has been successfully confirmed! Your unique QR code is attached below. 
              Please present this QR code at the event entrance for check-in.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <img src="cid:qrcode" alt="Event QR Code" style="max-width: 300px; padding: 10px; border: 2px solid #e0e0e0; border-radius: 4px;" />
            </div>
            
            <div style="background-color: white; padding: 20px; border-radius: 4px; border-left: 4px solid #667eea; margin: 20px 0;">
              <p style="margin: 5px 0; color: #666;"><strong>Ticket Code:</strong> ${ticketCode}</p>
              <p style="margin: 5px 0; color: #666;"><strong>Event ID:</strong> ${eventId}</p>
            </div>
            
            <p style="color: #999; font-size: 13px; margin-top: 30px; border-top: 1px solid #e0e0e0; padding-top: 20px;">
              This is an automated email. Please do not reply to this message. If you have any questions, contact the event organizers.
            </p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `ticket-${ticketCode}.png`,
          content: qrImageBuffer,
          cid: "qrcode",
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("QR Code email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Failed to send QR code email:", error);
    throw new Error(
      `Email sending failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}