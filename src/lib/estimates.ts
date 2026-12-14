// Shared helpers for estimates: labels, money, and dates.

export type EstimateStatus = "sent" | "won" | "lost";

export const STATUS_LABELS: Record<EstimateStatus, string> = {
  sent: "Waiting on reply",
  won: "Won",
  lost: "Lost",
};

export const STATUS_STYLES: Record<EstimateStatus, string> = {
  sent: "bg-amber-100 text-amber-900",
  won: "bg-green-100 text-green-900",
  lost: "bg-slate-200 text-slate-700",
};

export function isStatus(value: unknown): value is EstimateStatus {
  return value === "sent" || value === "won" || value === "lost";
}

// Time zone used to decide what "today" is. Version 1 assumes US Central;
// later each contractor can pick their own.
export const APP_TIME_ZONE = "America/Chicago";

export function todayISO(timeZone = APP_TIME_ZONE) {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

export function daysSince(isoDate: string, today = todayISO()) {
  const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${isoDate}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function formatMoney(amount: number | string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount));
}

export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function isoTimestampDaysAgo(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}
