import { NextResponse, type NextRequest } from "next/server";
import { runFollowUps } from "@/lib/follow-ups";

// Vercel calls this once a day (see vercel.json) to send any reminders that are due.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await runFollowUps();
    console.log("Daily follow-ups", result);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Daily follow-ups failed", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
