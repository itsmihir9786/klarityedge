import { NextResponse } from "next/server";
import { search_web } from "@/utils/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "Query parameter required" }, { status: 400 });
  }

  try {
    const results = await search_web(query);
    return NextResponse.json(results);
  } catch (error) {
    console.error("Web search error:", error);
    return NextResponse.json({ error: "Failed to perform web search" }, { status: 500 });
  }
}
