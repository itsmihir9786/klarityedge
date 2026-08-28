import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ schemeCode: string }> | { schemeCode: string } }
) {
  try {
    const resolvedParams = await Promise.resolve(params);
    const fund = await prisma.fund.findUnique({
      where: { schemeCode: resolvedParams.schemeCode },
      include: {
        metrics: true,
        navs: {
          orderBy: { date: "asc" },
        },
      },
    });

    if (!fund) {
      return NextResponse.json({ error: "Fund not found" }, { status: 404 });
    }

    return NextResponse.json(fund);
  } catch (error) {
    console.error("Error fetching fund detail:", error);
    return NextResponse.json({ error: "Failed to fetch fund detail" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
