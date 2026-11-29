import { NextResponse } from "next/server";
import { getFundDetail } from "@/lib/fundsService";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ schemeCode: string }> }
) {
  try {
    const { schemeCode } = await params;
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "1";

    const result = await getFundDetail(schemeCode, forceRefresh);

    if (!result.fund) {
      return NextResponse.json({ error: "Fund not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        ...result.fund,
        asOf: result.asOf,
        stale: result.stale,
        source: result.source,
      },
      {
        headers: {
          "Cache-Control": forceRefresh
            ? "no-store"
            : "public, s-maxage=14400, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching fund detail:", error);
    return NextResponse.json(
      { error: "Failed to fetch fund detail" },
      { status: 500 }
    );
  }
}
