import { NextRequest, NextResponse } from "next/server";
import { deleteQuoteRequest, isSheetsConfigured } from "@/lib/googleSheets";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> },
) {
  if (!isSheetsConfigured()) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }
  const { quoteId } = await params;

  try {
    await deleteQuoteRequest(quoteId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete quote request", error);
    return NextResponse.json({ error: "Couldn't delete that quote." }, { status: 500 });
  }
}
