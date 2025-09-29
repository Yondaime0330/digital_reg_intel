import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request: NextRequest) {
    const { fullName, email, message, category } = await request.json();

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        // Email to site owner
        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: process.env.SMTP_USER,
            subject: `${category} Support Request from ${email}`,
            html: `
        <p><strong>Name:</strong> ${fullName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Category:</strong> ${category}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
        });

        // Auto-reply to user
        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: email,
            subject: "Your Inquiry Has Been Received – Thank You for Reaching Out!",
            html: `
      <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; ">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); padding: 30px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1>DigitalRegIntel</h1>
            </div>
      <div style="font-family: \"Segoe UI\", Tahoma, Geneva, Verdana, sans-serif; color: #000000; font-size: 16px; line-height: 1.6;">
        <p>Hi <strong>${fullName}</strong>,</p>
    
        <p>Thank you for contacting <strong>DigitalRegIntel</strong>. We have successfully received your message and our team will get back to you as soon as possible.</p>
    
        <p>If your inquiry is urgent, feel free to reach out to us on our official social media handle.</p>
    
        <p>Best regards,<br />
        <strong>The DigitalRegIntel Team</strong></p>
    
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;" />
    
       <p style="font-size: 14px; color: #666; margin-top: 20px;">
  Follow us on 
  <a href="https://x.com/RegIntelX" target="_blank" style="text-decoration: none; color:rgb(11, 14, 22); font-weight: bold;">
    X (formerly Twitter)
  </a> 
  for updates.
</p>

      </div>
      </div>
      </div>
    `

        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error sending emails:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}