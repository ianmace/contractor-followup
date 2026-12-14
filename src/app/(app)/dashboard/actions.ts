"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { runFollowUps } from "@/lib/follow-ups";

export type RunState = { message?: string; error?: string };

// Lets a contractor send any reminders that are due right now, for their own estimates only.
export async function sendFollowUpsNow(): Promise<RunState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  try {
    const r = await runFollowUps({ userId });
    const parts = [
      r.sent === 0
        ? "No follow-ups were due."
        : `Sent ${r.sent} follow-up email${r.sent === 1 ? "" : "s"}.`,
    ];
    if (r.skippedNoEmail > 0) {
      parts.push(
        `${r.skippedNoEmail} estimate${r.skippedNoEmail === 1 ? " is" : "s are"} due but the customer has no email address.`,
      );
    }
    if (r.failed > 0) {
      return { error: `${parts.join(" ")} ${r.failed} failed: ${r.errors.join("; ")}` };
    }
    return { message: parts.join(" ") };
  } catch (error) {
    console.error("sendFollowUpsNow failed", error);
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
