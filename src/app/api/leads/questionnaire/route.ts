import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, type SendEmailResult } from "@/lib/email";
import {
  buildPartnerLeadReportEmail,
  buildUserThankYouEmail,
} from "@/lib/email/templates";
import { checkRateLimit } from "@/lib/rate-limit";
import { questionnaireSchema } from "@/lib/questionnaire";
import { PARTNERS_EMAIL } from "@/config/contact";

const DEFAULT_PARTNER_EMAIL = PARTNERS_EMAIL;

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

function didDeliver(result: PromiseSettledResult<SendEmailResult>): boolean {
  return result.status === "fulfilled" && result.value.success && !result.value.dryRun;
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
      const firstError =
        parsed.error.issues[0]?.message || "Please check your inputs and try again.";
      return NextResponse.json(
        { error: firstError, fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanMessage = data.message.length > 0 ? data.message : null;

    const lead = await prisma.lead.create({
      data: {
        fullname: data.name,
        email: data.email,
        phone: data.phone,
        intent: data.intent,
        message: cleanMessage,
        source: data.source,
        status: "New",
      },
    });

    const utmParams: Record<string, string> = { ...data.utm };
    if (data.source && data.source !== "questionnaire" && !utmParams.utm_source) {
      utmParams.utm_source = data.source;
    }

    const partnerEmailTo =
      process.env.TEAM_NOTIFICATION_EMAIL?.trim() || DEFAULT_PARTNER_EMAIL;

    const userEmail = buildUserThankYouEmail({
      name: data.name,
      phone: data.phone,
      intent: data.intent,
      message: cleanMessage,
    });

    const partnerEmail = buildPartnerLeadReportEmail({
      leadId: lead.id,
      submittedAt: lead.createdAt,
      name: data.name,
      email: data.email,
      phone: data.phone,
      intent: data.intent,
      message: cleanMessage,
      source: data.source,
      utmParams,
    });

    const [partnerSettled, userSettled] = await Promise.allSettled([
      sendEmail({
        to: partnerEmailTo,
        replyTo: partnerEmail.replyTo,
        subject: partnerEmail.subject,
        html: partnerEmail.html,
        text: partnerEmail.text,
      }),
      sendEmail({
        to: data.email,
        replyTo: userEmail.replyTo,
        subject: userEmail.subject,
        html: userEmail.html,
        text: userEmail.text,
      }),
    ]);

    if (partnerSettled.status === "rejected") {
      console.error("[Questionnaire] Partners email threw:", partnerSettled.reason);
    } else if (!partnerSettled.value.success) {
      console.error("[Questionnaire] Partners email failed:", partnerSettled.value.error);
    }

    if (userSettled.status === "rejected") {
      console.error("[Questionnaire] User thank-you email threw:", userSettled.reason);
    } else if (!userSettled.value.success) {
      console.error("[Questionnaire] User thank-you email failed:", userSettled.value.error);
    }

    const partnerEmailSent = didDeliver(partnerSettled);
    const userEmailSent = didDeliver(userSettled);

    try {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          partnerEmailSent,
          userEmailSent,
        },
      });
    } catch (flagUpdateError: unknown) {
      console.error(
        "[Questionnaire] Failed to update email delivery flags on Lead:",
        flagUpdateError
      );
    }

    return NextResponse.json(
      {
        success: true,
        lead: {
          id: lead.id,
          name: lead.fullname,
          source: lead.source,
          partnerEmailSent,
          userEmailSent,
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
