import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteEstimate, setEstimateStatus, updateEstimate } from "../actions";
import { EstimateForm, type Estimate } from "@/components/estimate-form";
import { DeleteButton } from "@/components/delete-button";
import { StatusBadge } from "@/components/status-badge";
import { Alert } from "@/components/ui";
import { daysSince, formatMoney } from "@/lib/estimates";

export const metadata = { title: "Estimate · ContractorFollowUp" };

async function EstimateDetails({ params, searchParams }: PageProps<"/estimates/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;

  const supabase = await createClient();
  const [{ data: estimate }, { data: customers }] = await Promise.all([
    supabase
      .from("estimates")
      .select("id, customer_id, description, amount, sent_on, status, follow_ups_enabled, follow_ups_sent, customers(name)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("customers").select("id, name").order("name"),
  ]);
  if (!estimate) notFound();
  const e = estimate as unknown as Estimate & {
    follow_ups_sent: number;
    customers: { name: string } | null;
  };

  return (
    <>
      <div className="mt-2 mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-slate-900">
          {formatMoney(e.amount)} for{" "}
          <Link href={`/customers/${e.customer_id}`} className="text-amber-700 hover:underline">
            {e.customers?.name ?? "customer"}
          </Link>
        </h1>
        <StatusBadge status={e.status} />
      </div>

      {saved && (
        <div className="mb-4">
          <Alert kind="success">Saved.</Alert>
        </div>
      )}

      {e.status === "sent" && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-900">
            Sent {daysSince(e.sent_on)} days ago · {e.follow_ups_sent} follow-up
            {e.follow_ups_sent === 1 ? "" : "s"} sent so far. Did the customer decide?
          </p>
          <div className="mt-3 flex gap-2">
            <form action={setEstimateStatus.bind(null, e.id, "won")}>
              <button className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">
                Mark Won
              </button>
            </form>
            <form action={setEstimateStatus.bind(null, e.id, "lost")}>
              <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
                Mark Lost
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <EstimateForm
          key={JSON.stringify(e)}
          action={updateEstimate.bind(null, e.id)}
          customers={customers ?? []}
          estimate={e}
          submitLabel="Save changes"
        />
      </div>
      <div className="mt-6">
        <DeleteButton
          label="Delete estimate"
          question="Delete this estimate for good?"
          action={deleteEstimate.bind(null, e.id)}
        />
      </div>
    </>
  );
}

export default function EstimatePage(props: PageProps<"/estimates/[id]">) {
  return (
    <div className="max-w-xl">
      <Link href="/estimates" className="text-sm font-medium text-amber-700 hover:underline">
        ← All estimates
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-200" />}>
        <EstimateDetails {...props} />
      </Suspense>
    </div>
  );
}
