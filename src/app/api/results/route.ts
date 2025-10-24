import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { jobId, feedback } = await req.json();

  // Future: Save feedback in a `HiringFeedback` model
  return NextResponse.json({ message: "Feedback received" });
}
