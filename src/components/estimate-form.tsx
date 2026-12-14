"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { EstimateFormState } from "@/app/(app)/estimates/actions";
import { STATUS_LABELS, type EstimateStatus } from "@/lib/estimates";
import { Alert, buttonClass } from "@/components/ui";

export type Estimate = {
  id: string;
  customer_id: string;
  description: string;
  amount: number;
  sent_on: string;
  status: EstimateStatus;
  follow_ups_enabled: boolean;
};

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";

function localToday() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EstimateForm({
  action,
  customers,
  estimate,
  defaultCustomerId,
  submitLabel,
}: {
  action: (prev: EstimateFormState, formData: FormData) => Promise<EstimateFormState>;
  customers: { id: string; name: string }[];
  estimate?: Estimate;
  defaultCustomerId?: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const dateRef = useRef<HTMLInputElement>(null);
  const [followUps, setFollowUps] = useState(estimate?.follow_ups_enabled ?? true);

  // New estimates default to today's date on the contractor's own device.
  useEffect(() => {
    if (dateRef.current && !dateRef.current.value) {
      dateRef.current.value = localToday();
    }
  }, []);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert kind="error">{state.error}</Alert>}

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Customer</span>
        <select
          name="customer_id"
          required
          defaultValue={estimate?.customer_id ?? defaultCustomerId ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choose a customer…
          </option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Job description</span>
        <textarea
          name="description"
          rows={3}
          required
          defaultValue={estimate?.description ?? ""}
          placeholder="e.g. 200 amp panel upgrade and new grounding"
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Amount ($)</span>
          <input
            name="amount"
            inputMode="decimal"
            required
            defaultValue={estimate ? String(estimate.amount) : ""}
            placeholder="2500"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Date sent</span>
          <input
            ref={dateRef}
            name="sent_on"
            type="date"
            required
            defaultValue={estimate?.sent_on ?? ""}
            className={inputClass}
          />
        </label>
      </div>

      {estimate && (
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select name="status" defaultValue={estimate.status} className={inputClass}>
            {(Object.keys(STATUS_LABELS) as EstimateStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <input
          name="follow_ups_enabled"
          type="checkbox"
          checked={followUps}
          onChange={(e) => setFollowUps(e.target.checked)}
          className="mt-1 h-5 w-5 accent-amber-500"
        />
        <span>
          <span className="block text-sm font-medium text-slate-900">
            Send automatic follow-up emails
          </span>
          <span className="block text-sm text-slate-600">
            Reminders go out 3 and 7 days after the date sent, until you mark it
            Won or Lost.
          </span>
        </span>
      </label>

      <button className={`${buttonClass} sm:w-auto`} disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
