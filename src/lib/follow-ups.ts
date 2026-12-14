import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_BODY, DEFAULT_SUBJECT, fillTemplate } from "@/lib/follow-up-template";
import { daysSince, formatMoney, todayISO } from "@/lib/estimates";

// When each reminder goes out, counted in days after the estimate's "date sent".
export const FOLLOW_UP_DAYS = [3, 7];
// Never send two reminders for the same estimate closer together than this.
const MIN_DAYS_BETWEEN = 3;

export type FollowUpResult = {
  sent: number;
  skippedNoEmail: number;
  failed: number;
  errors: string[];
};

type DueEstimate = {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  sent_on: string;
  follow_ups_sent: number;
  last_follow_up_at: string | null;
  customers: { name: string; email: string | null } | null;
};

type Contractor = {
  businessName: string;
  phone: string;
  replyTo: string | null;
  subject: string;
  body: string;
};

function cleanName(name: string) {
  return name.replace(/[<>"\r\n]/g, "").trim() || "ContractorFollowUp";
}

// Checks every estimate that's still waiting on a reply and emails the customer
// if a reminder is due. Pass a userId to only check one contractor's estimates.
export async function runFollowUps(options: { userId?: string } = {}): Promise<FollowUpResult> {
  const result: FollowUpResult = { sent: 0, skippedNoEmail: 0, failed: 0, errors: [] };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set in Vercel's environment variables.");
  const resend = new Resend(apiKey);
  const fromAddress = process.env.EMAIL_FROM_ADDRESS || "onboarding@resend.dev";

  const supabase = createAdminClient();
  let query = supabase
    .from("estimates")
    .select("id, user_id, description, amount, sent_on, follow_ups_sent, last_follow_up_at, customers(name, email)")
    .eq("status", "sent")
    .eq("follow_ups_enabled", true)
    .lt("follow_ups_sent", FOLLOW_UP_DAYS.length);
  if (options.userId) query = query.eq("user_id", options.userId);
  const { data, error } = await query;
  if (error) throw new Error(`Couldn't load estimates: ${error.message}`);

  const today = todayISO();
  const contractors = new Map<string, Contractor>();

  async function getContractor(userId: string): Promise<Contractor> {
    const cached = contractors.get(userId);
    if (cached) return cached;
    const [{ data: settings }, { data: userData }] = await Promise.all([
      supabase.from("contractor_settings").select("*").eq("user_id", userId).maybeSingle(),
      supabase.auth.admin.getUserById(userId),
    ]);
    const user = userData?.user;
    const contractor: Contractor = {
      businessName:
        settings?.business_name || (user?.user_metadata?.business_name as string) || "",
      phone: settings?.phone || "",
      replyTo: settings?.reply_to_email || user?.email || null,
      subject: settings?.email_subject || DEFAULT_SUBJECT,
      body: settings?.email_body || DEFAULT_BODY,
    };
    contractors.set(userId, contractor);
    return contractor;
  }

  for (const estimate of (data ?? []) as unknown as DueEstimate[]) {
    const next = estimate.follow_ups_sent + 1;
    if (daysSince(estimate.sent_on, today) < FOLLOW_UP_DAYS[next - 1]) continue;
    if (
      estimate.last_follow_up_at &&
      daysSince(estimate.last_follow_up_at.slice(0, 10), today) < MIN_DAYS_BETWEEN
    ) {
      continue;
    }
    const to = estimate.customers?.email?.trim();
    if (!to) {
      result.skippedNoEmail++;
      continue;
    }

    // Claim this reminder first, so two runs at once can never send it twice.
    const { data: claimed } = await supabase
      .from("estimates")
      .update({ follow_ups_sent: next, last_follow_up_at: new Date().toISOString() })
      .eq("id", estimate.id)
      .eq("follow_ups_sent", estimate.follow_ups_sent)
      .select("id");
    if (!claimed || claimed.length === 0) continue;

    const contractor = await getContractor(estimate.user_id);
    const values = {
      customer_name: estimate.customers?.name ?? "there",
      job: estimate.description,
      amount: formatMoney(estimate.amount),
      business_name: contractor.businessName,
      phone: contractor.phone,
    };

    const { error: sendError } = await resend.emails.send(
      {
        from: `${cleanName(contractor.businessName)} <${fromAddress}>`,
        to,
        replyTo: contractor.replyTo ?? undefined,
        subject: fillTemplate(contractor.subject, values).replace(/[\r\n]+/g, " "),
        text: fillTemplate(contractor.body, values),
      },
      { idempotencyKey: `follow-up-${estimate.id}-${next}` },
    );

    if (sendError) {
      // Undo the claim so it's tried again next time.
      await supabase
        .from("estimates")
        .update({
          follow_ups_sent: estimate.follow_ups_sent,
          last_follow_up_at: estimate.last_follow_up_at,
        })
        .eq("id", estimate.id);
      result.failed++;
      result.errors.push(`${to}: ${sendError.message}`);
      console.error("Follow-up email failed", estimate.id, sendError);
      continue;
    }

    await supabase.from("follow_up_emails").insert({
      user_id: estimate.user_id,
      estimate_id: estimate.id,
      follow_up_number: next,
      to_email: to,
    });
    result.sent++;
  }

  return result;
}
