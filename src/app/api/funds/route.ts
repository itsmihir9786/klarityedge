import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const funds = await prisma.fund.findMany({
      where: { isActive: true },
      include: {
        metrics: {
          select: {
            navLatest: true,
            return1Y: true,
            return3Y: true,
          },
        },
      },
      orderBy: {
        schemeName: "asc",
      },
    });

    return NextResponse.json(funds);
  } catch (error) {
    console.error("Error fetching funds:", error);
    return NextResponse.json({ error: "Failed to fetch funds" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
