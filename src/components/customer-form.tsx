"use client";

import { useActionState, useState } from "react";
import type { CustomerFormState } from "@/app/(app)/customers/actions";
import { Alert, buttonClass } from "@/components/ui";

export type Customer = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
};

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";

function Input({
  label,
  name,
  type = "text",
  defaultValue,
  autoComplete,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | null;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {!required && <span className="font-normal text-slate-400"> (optional)</span>}
      </span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        autoComplete={autoComplete}
        required={required}
        className={inputClass}
      />
    </label>
  );
}

export function CustomerForm({
  action,
  customer,
  submitLabel,
}: {
  action: (prev: CustomerFormState, formData: FormData) => Promise<CustomerFormState>;
  customer?: Customer;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <Input label="Name" name="name" defaultValue={customer?.name} autoComplete="off" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Phone" name="phone" type="tel" defaultValue={customer?.phone} autoComplete="off" />
        <Input label="Email" name="email" type="email" defaultValue={customer?.email} autoComplete="off" />
      </div>
      <Input label="Address" name="address" defaultValue={customer?.address} autoComplete="off" />
      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Notes <span className="font-normal text-slate-400">(optional)</span>
        </span>
        <textarea
          name="notes"
          rows={4}
          defaultValue={customer?.notes ?? ""}
          className={inputClass}
        />
      </label>
      <button className={`${buttonClass} sm:w-auto`} disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}

export function DeleteCustomerButton({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
      >
        Delete customer
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-slate-700">Delete this customer for good?</span>
      <button className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">
        Yes, delete
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        Cancel
      </button>
    </form>
  );
}
