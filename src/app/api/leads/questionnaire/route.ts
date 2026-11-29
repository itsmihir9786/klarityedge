import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { escapeHtml, questionnaireSchema } from "@/lib/questionnaire";

function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = checkRateLimit(`questionnaire:${clientIp}`, 5, 10 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes before trying again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      typeof rawBody === "object" &&
      rawBody !== null &&
      "website" in rawBody &&
      typeof (rawBody as { website?: unknown }).website === "string" &&
      (rawBody as { website: string }).website.trim().length > 0
    ) {
      return NextResponse.json(
        { error: "Invalid submission." },
        { status: 400 }
      );
    }

    const parsed = questionnaireSchema.safeParse(rawBody);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      const firstError = parsed.error.issues[0]?.message || "Please check your inputs and try again.";
      return NextResponse.json(
        { error: firstError, fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanMessage = data.message.length > 0 ? data.message : null;

    const lead = await prisma.lead.upsert({
      where: { email: data.email },
      create: {
        fullname: data.name,
        email: data.email,
        phone: data.phone,
        intent: data.intent,
        message: cleanMessage,
        source: data.source,
        status: "New",
      },
      update: {
        fullname: data.name,
        phone: data.phone,
        intent: data.intent,
        message: cleanMessage,
        source: data.source,
      },
    });

    const safeName = escapeHtml(data.name);
    const safeEmail = escapeHtml(data.email);
    const safePhone = escapeHtml(data.phone);
    const safeIntent = escapeHtml(data.intent);
    const safeSource = escapeHtml(data.source);
    const safeMessage = cleanMessage
      ? escapeHtml(cleanMessage).replace(/\r?\n/g, "<br/>")
      : "None provided";
    const submittedAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    const adminEmail =
      process.env.TEAM_NOTIFICATION_EMAIL?.trim() ||
      process.env.TITAN_EMAIL?.trim();

    const emailTasks: Promise<void>[] = [];

    if (adminEmail) {
      const adminHtml = `
        <div style="font-family: Arial, sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px;">
          <h2 style="color: #0A2540; margin-top: 0;">New Questionnaire Lead</h2>
          <p style="color: #4b5563; font-size: 14px;">A visitor completed the <strong>/start</strong> questionnaire on Klarity Edge LLP.</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px;">
            <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Full Name:</td><td style="padding: 8px 0;">${safeName}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Email ID:</td><td style="padding: 8px 0;">${safeEmail}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Mobile No:</td><td style="padding: 8px 0;">+91 ${safePhone}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Intent:</td><td style="padding: 8px 0; color: #D99700; font-weight: bold;">${safeIntent}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Source:</td><td style="padding: 8px 0;">${safeSource}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold; vertical-align: top;">Feedback / Queries:</td><td style="padding: 8px 0;">${safeMessage}</td></tr>
            <tr><td style="padding: 8px 0; font-weight: bold;">Submitted (IST):</td><td style="padding: 8px 0;">${escapeHtml(submittedAt)}</td></tr>
          </table>
        </div>
      `;

      emailTasks.push(
        sendEmail({
          to: adminEmail,
          subject: `New Questionnaire Lead: ${data.name} (${data.intent})`,
          html: adminHtml,
        })
          .then((res) => {
            if (!res.success) {
              console.error("[Questionnaire] Admin notification email failed:", res.error);
            }
          })
          .catch((err) => {
            console.error("[Questionnaire] Admin notification email error:", err);
          })
      );
    } else {
      console.warn("[Questionnaire] TEAM_NOTIFICATION_EMAIL and TITAN_EMAIL are not configured; skipping admin email.");
    }

    const userHtml = `
      <div style="font-family: Arial, sans-serif; color: #0A2540; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px;">
        <h2 style="color: #F2A900; margin-top: 0;">Thank You, ${safeName}!</h2>
        <p style="font-size: 15px; line-height: 1.6;">
          We have received your request regarding <strong>${safeIntent}</strong>.
        </p>
        <p style="font-size: 15px; line-height: 1.6;">
          Our advisory team at Klarity Edge LLP will review your details and contact you shortly on <strong>+91 ${safePhone}</strong> or via email.
        </p>
        <p style="font-size: 14px; color: #4b5563; margin-top: 24px;">
          Best regards,<br/>
          <strong>Klarity Edge LLP</strong><br/>
          Clarity Today • Prosperity Tomorrow
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="font-size: 11px; color: #6b7280; line-height: 1.4;">
          Disclaimer: Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
        </p>
      </div>
    `;

    emailTasks.push(
      sendEmail({
        to: data.email,
        subject: "Thank you for contacting Klarity Edge LLP",
        html: userHtml,
      })
        .then((res) => {
          if (!res.success) {
            console.error("[Questionnaire] User confirmation email failed:", res.error);
          }
        })
        .catch((err) => {
          console.error("[Questionnaire] User confirmation email error:", err);
        })
    );

    await Promise.allSettled(emailTasks);

    return NextResponse.json(
      {
        success: true,
        lead: {
          id: lead.id,
          name: lead.fullname,
          source: lead.source,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[Questionnaire] Lead submission failed:", error);
    return NextResponse.json(
      { error: "Unable to submit your request right now. Please try again later." },
      { status: 500 }
    );
  }
}
