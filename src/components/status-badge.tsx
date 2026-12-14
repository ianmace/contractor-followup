import { STATUS_LABELS, STATUS_STYLES, type EstimateStatus } from "@/lib/estimates";

export function StatusBadge({ status }: { status: EstimateStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
