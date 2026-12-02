import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import * as z from "zod";
import { sendEmail } from "@/lib/email";
import { ARN_LABEL } from "@/config/credentials";

const prisma = new PrismaClient();

const signupSchema = z.object({
  fullname: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = signupSchema.parse(body);

    const lead = await prisma.lead.create({
      data: {
        fullname: validatedData.fullname,
        email: validatedData.email,
        phone: validatedData.phone,
        source: "contact",
      },
    });

    // Send email to client
    const clientHtml = `
      <div style="font-family: sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #F2A900;">Welcome to Klarity Edge LLP</h2>
        <p>Hi ${validatedData.fullname},</p>
        <p>Thank you for showing interest in starting a SIP with us. Our advisory team will reach out to you shortly on ${validatedData.phone}.</p>
        <p>Best regards,<br>Klarity Edge Team</p>
        <p style="font-size: 11px; color: #6b7280; margin-top: 16px;">${ARN_LABEL}<br>Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</p>
      </div>
    `;
    const clientEmailRes = await sendEmail({
      to: validatedData.email,
      subject: "Welcome to Klarity Edge — Let's Start Your Investment Journey",
      html: clientHtml,
    });
    if (!clientEmailRes.success) {
      console.warn("Client confirmation email failed:", clientEmailRes.error);
    }

    // Send email to Team
    if (process.env.TEAM_NOTIFICATION_EMAIL) {
      const teamHtml = `
        <div style="font-family: sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto;">
          <h2>New Lead Signup</h2>
          <p><strong>Name:</strong> ${validatedData.fullname}</p>
          <p><strong>Email:</strong> ${validatedData.email}</p>
          <p><strong>Phone:</strong> ${validatedData.phone}</p>
          <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        </div>
      `;
      const teamEmailRes = await sendEmail({
        to: process.env.TEAM_NOTIFICATION_EMAIL,
        subject: "New Lead Registration - Klarity Edge",
        html: teamHtml,
      });
      if (!teamEmailRes.success) {
        console.warn("Team notification email failed:", teamEmailRes.error);
      }
    }

    return NextResponse.json({ success: true, lead }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data provided." }, { status: 400 });
    }
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: "This email is already registered." }, { status: 400 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
