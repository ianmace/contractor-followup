import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteCustomer, updateCustomer } from "../actions";
import { CustomerForm } from "@/components/customer-form";
import { DeleteButton } from "@/components/delete-button";
import { ESTIMATE_ROW_SELECT, EstimateList, type EstimateRow } from "@/components/estimate-list";
import { Alert } from "@/components/ui";

export const metadata = { title: "Customer · ContractorFollowUp" };

async function CustomerDetails({ params, searchParams }: PageProps<"/customers/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;

  const supabase = await createClient();
  const [{ data: customer }, { data: estimateData }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone, email, address, notes")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("estimates")
      .select(ESTIMATE_ROW_SELECT)
      .eq("customer_id", id)
      .order("sent_on", { ascending: false }),
  ]);
  if (!customer) notFound();
  const estimates = (estimateData ?? []) as unknown as EstimateRow[];

  return (
    <>
      <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-900">{customer.name}</h1>
      {saved && (
        <div className="mb-4">
          <Alert kind="success">Saved.</Alert>
        </div>
      )}
      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Estimates</h2>
          <Link href={`/estimates/new?customer=${customer.id}`} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            + New estimate
          </Link>
        </div>
        {estimates.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
            No estimates for this customer yet.
          </p>
        ) : (
          <EstimateList estimates={estimates} showCustomer={false} />
        )}
      </section>
      <h2 className="mb-3 text-lg font-semibold text-slate-900">Contact details</h2>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <CustomerForm
          key={JSON.stringify(customer)}
          action={updateCustomer.bind(null, customer.id)}
          customer={customer}
          submitLabel="Save changes"
        />
      </div>
      <div className="mt-6">
        <DeleteButton
          label="Delete customer"
          question="Delete this customer and all their estimates for good?"
          action={deleteCustomer.bind(null, customer.id)}
        />
      </div>
    </>
  );
}

export default function CustomerPage(props: PageProps<"/customers/[id]">) {
  return (
    <div className="max-w-xl">
      <Link href="/customers" className="text-sm font-medium text-amber-700 hover:underline">
        ← All customers
      </Link>
      <Suspense fallback={<div className="mt-4 h-80 animate-pulse rounded-2xl bg-slate-200" />}>
        <CustomerDetails {...props} />
      </Suspense>
    </div>
  );
}
