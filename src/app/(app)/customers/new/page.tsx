import Link from "next/link";
import { createCustomer } from "../actions";
import { CustomerForm } from "@/components/customer-form";

export const metadata = { title: "Add customer · ContractorFollowUp" };

export default function NewCustomerPage() {
  return (
    <div className="max-w-xl">
      <Link href="/customers" className="text-sm font-medium text-amber-700 hover:underline">
        ← All customers
      </Link>
      <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-900">Add customer</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <CustomerForm action={createCustomer} submitLabel="Save customer" />
      </div>
    </div>
  );
}
