import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ESTIMATE_ROW_SELECT, EstimateList, type EstimateRow } from "@/components/estimate-list";
import { buttonClass } from "@/components/ui";
import { formatMoney, isoTimestampDaysAgo } from "@/lib/estimates";
import { SendNowButton } from "@/components/send-now-button";
import { sendFollowUpsNow } from "./actions";

export const metadata = { title: "Dashboard · ContractorFollowUp" };

function Stat({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 sm:p-5"
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{value}</p>
    </Link>
  );
}

async function Dashboard() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");
  const businessName =
    (claims.user_metadata?.business_name as string | undefined) ?? "there";

  const weekAgo = isoTimestampDaysAgo(7);
  const [{ data: totals }, { data: waitingData }, { count: customerCount }, { count: followUpCount }] =
    await Promise.all([
      supabase.from("estimates").select("amount, status"),
      supabase
        .from("estimates")
        .select(ESTIMATE_ROW_SELECT)
        .eq("status", "sent")
        .order("sent_on", { ascending: true })
        .limit(10),
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase
        .from("follow_up_emails")
        .select("id", { count: "exact", head: true })
        .gte("sent_at", weekAgo),
    ]);

  const rows = totals ?? [];
  const sum = (status: string) =>
    rows.filter((r) => r.status === status).reduce((t, r) => t + Number(r.amount), 0);
  const waitingCount = rows.filter((r) => r.status === "sent").length;
  const waiting = (waitingData ?? []) as unknown as EstimateRow[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {businessName}</h1>
        <Link href="/estimates/new" className={`${buttonClass} w-auto`}>
          + Add estimate
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Waiting on reply" value={String(waitingCount)} href="/estimates?status=sent" />
        <Stat label="Value waiting" value={formatMoney(sum("sent"))} href="/estimates?status=sent" />
        <Stat label="Total won" value={formatMoney(sum("won"))} href="/estimates?status=won" />
        <Stat label="Follow-ups sent this week" value={String(followUpCount ?? 0)} href="/estimates?status=sent" />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Follow-up emails go out automatically every morning around 9 AM
          Central. You have {customerCount ?? 0} customer
          {customerCount === 1 ? "" : "s"}.
        </p>
        <SendNowButton action={sendFollowUpsNow} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Waiting on a reply (oldest first)
        </h2>
        {waiting.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-600">
            Nothing waiting. Nice work!
          </p>
        ) : (
          <EstimateList estimates={waiting} />
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-200" />}>
      <Dashboard />
    </Suspense>
  );
}
