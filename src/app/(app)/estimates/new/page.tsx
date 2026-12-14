import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { createEstimate } from "../actions";
import { EstimateForm } from "@/components/estimate-form";
import { buttonClass } from "@/components/ui";

export const metadata = { title: "Add estimate · ContractorFollowUp" };

async function NewEstimate({ searchParams }: PageProps<"/estimates/new">) {
  const { customer } = await searchParams;
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("id, name")
    .order("name");

  if (!customers || customers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-slate-600">Add a customer first, then you can log an estimate for them.</p>
        <Link href="/customers/new" className={`${buttonClass} mt-4 sm:w-auto`}>
          Add a customer
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <EstimateForm
        action={createEstimate}
        customers={customers}
        defaultCustomerId={typeof customer === "string" ? customer : undefined}
        submitLabel="Save estimate"
      />
    </div>
  );
}

export default function NewEstimatePage(props: PageProps<"/estimates/new">) {
  return (
    <div className="max-w-xl">
      <Link href="/estimates" className="text-sm font-medium text-amber-700 hover:underline">
        ← All estimates
      </Link>
      <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-900">Add estimate</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-200" />}>
        <NewEstimate {...props} />
      </Suspense>
    </div>
  );
}
