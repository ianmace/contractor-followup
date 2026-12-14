import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { daysSince, formatDate, formatMoney, type EstimateStatus } from "@/lib/estimates";

export type EstimateRow = {
  id: string;
  description: string;
  amount: number;
  sent_on: string;
  status: EstimateStatus;
  customers: { name: string } | null;
};

export const ESTIMATE_ROW_SELECT =
  "id, description, amount, sent_on, status, customers(name)";

export function EstimateList({
  estimates,
  showCustomer = true,
}: {
  estimates: EstimateRow[];
  showCustomer?: boolean;
}) {
  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {estimates.map((e) => (
        <li key={e.id}>
          <Link href={`/estimates/${e.id}`} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-slate-50">
            <div className="min-w-0">
              {showCustomer && (
                <p className="font-semibold text-slate-900">{e.customers?.name ?? "Customer"}</p>
              )}
              <p className={`truncate text-sm ${showCustomer ? "text-slate-600" : "font-medium text-slate-900"}`}>
                {e.description}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                Sent {formatDate(e.sent_on)}
                {e.status === "sent" && ` · ${daysSince(e.sent_on)} days ago`}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="font-semibold text-slate-900">{formatMoney(e.amount)}</span>
              <StatusBadge status={e.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
