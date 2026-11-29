import { NextResponse } from "next/server";
import { getFundsList } from "@/lib/fundsService";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "1";
    const result = await getFundsList(forceRefresh);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=14400, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Error fetching funds:", error);
    return NextResponse.json(
      { funds: [], asOf: null, stale: true, error: "Failed to fetch funds" },
      { status: 500 }
    );
  }
}
