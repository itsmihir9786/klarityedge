import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import * as z from "zod";
import { sendEmail } from "@/lib/email";
import { ARN_LABEL } from "@/config/credentials";

const prisma = new PrismaClient();

const inquirySchema = z.object({
  email: z.string().email(),
  message: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = inquirySchema.parse(body);

    const inquiry = await prisma.inquiry.create({
      data: {
        email: validatedData.email,
        message: validatedData.message,
      },
    });

    // Send email to Team
    if (process.env.TEAM_NOTIFICATION_EMAIL) {
      const teamHtml = `
        <div style="font-family: sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto;">
          <h2>New Inquiry Received</h2>
          <p><strong>From Email:</strong> ${validatedData.email}</p>
          <p><strong>Message:</strong></p>
          <blockquote style="border-left: 4px solid #F2A900; padding-left: 1rem; color: #555;">
            ${validatedData.message}
          </blockquote>
          <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
          <p style="font-size: 11px; color: #6b7280; margin-top: 16px;">${ARN_LABEL}</p>
        </div>
      `;
      const teamEmailRes = await sendEmail({
        to: process.env.TEAM_NOTIFICATION_EMAIL,
        subject: "New Inquiry - Klarity Edge",
        html: teamHtml,
      });
      if (!teamEmailRes.success) {
        console.warn("Team inquiry email failed:", teamEmailRes.error);
      }
    }

    return NextResponse.json({ success: true, inquiry }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data provided." }, { status: 400 });
    }
    console.error("Inquiry error:", error);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
