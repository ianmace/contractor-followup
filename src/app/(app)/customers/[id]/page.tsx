import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteCustomer, updateCustomer } from "../actions";
import { CustomerForm, DeleteCustomerButton } from "@/components/customer-form";
import { Alert } from "@/components/ui";

export const metadata = { title: "Customer · ContractorFollowUp" };

async function CustomerDetails({ params, searchParams }: PageProps<"/customers/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;

  const supabase = await createClient();
  const { data: customer } = await supabase
    .from("customers")
    .select("id, name, phone, email, address, notes")
    .eq("id", id)
    .maybeSingle();
  if (!customer) notFound();

  return (
    <>
      <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-900">{customer.name}</h1>
      {saved && (
        <div className="mb-4">
          <Alert kind="success">Saved.</Alert>
        </div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <CustomerForm
          key={JSON.stringify(customer)}
          action={updateCustomer.bind(null, customer.id)}
          customer={customer}
          submitLabel="Save changes"
        />
      </div>
      <div className="mt-6">
        <DeleteCustomerButton action={deleteCustomer.bind(null, customer.id)} />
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
