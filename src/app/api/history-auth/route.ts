import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import * as z from "zod";

const prisma = new PrismaClient();

const authSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = authSchema.parse(body);

    console.log(`[HistoryTracker] Fetching history for email: ${validatedData.email}`);

    const leads = await prisma.lead.findMany({
      where: { email: validatedData.email },
      orderBy: { createdAt: "desc" },
    });

    const inquiries = await prisma.inquiry.findMany({
      where: { email: validatedData.email },
      orderBy: { createdAt: "desc" },
    });

    // Combine and sort by date descending
    const history = [
      ...leads.map((l) => ({ type: "lead", id: l.id, status: l.status, createdAt: l.createdAt, message: "" })),
      ...inquiries.map((i) => ({ type: "inquiry", id: i.id, status: i.status, createdAt: i.createdAt, message: i.message })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ success: true, history }, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid email provided." }, { status: 400 });
    }
    console.error("History auth error:", error);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
