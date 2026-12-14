import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { buttonClass } from "@/components/ui";
import { ESTIMATE_ROW_SELECT, EstimateList, type EstimateRow } from "@/components/estimate-list";
import { isStatus, STATUS_LABELS, type EstimateStatus } from "@/lib/estimates";

export const metadata = { title: "Estimates · ContractorFollowUp" };

const FILTERS: { value: EstimateStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "sent", label: STATUS_LABELS.sent },
  { value: "won", label: STATUS_LABELS.won },
  { value: "lost", label: STATUS_LABELS.lost },
];

async function Estimates({ searchParams }: PageProps<"/estimates">) {
  const { status } = await searchParams;
  const filter = isStatus(status) ? status : "all";

  const supabase = await createClient();
  let query = supabase
    .from("estimates")
    .select(ESTIMATE_ROW_SELECT)
    .order("sent_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (filter !== "all") query = query.eq("status", filter);
  const { data, error } = await query;
  const estimates = (data ?? []) as unknown as EstimateRow[];

  return (
    <>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "all" ? "/estimates" : `/estimates?status=${f.value}`}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
              filter === f.value
                ? "bg-slate-900 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>
      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
          We couldn&apos;t load your estimates. Please refresh the page.
        </p>
      ) : estimates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-slate-600">
            {filter === "all" ? "You haven't added any estimates yet." : "No estimates here yet."}
          </p>
          {filter === "all" && (
            <Link href="/estimates/new" className={`${buttonClass} mt-4 sm:w-auto`}>
              Add your first estimate
            </Link>
          )}
        </div>
      ) : (
        <EstimateList estimates={estimates} />
      )}
    </>
  );
}

export default function EstimatesPage(props: PageProps<"/estimates">) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Estimates</h1>
        <Link href="/estimates/new" className={`${buttonClass} w-auto`}>
          + Add estimate
        </Link>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-200" />}>
        <Estimates {...props} />
      </Suspense>
    </div>
  );
}
