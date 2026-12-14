import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard · ContractorFollowUp" };

async function Welcome() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  const businessName =
    (claims.user_metadata?.business_name as string | undefined) ?? "there";
  const { count } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {businessName}!
        </h1>
        <p className="mt-2 text-slate-600">
          You&apos;re signed in as {claims.email}. Estimates and automatic
          follow-ups will show up here soon.
        </p>
      </div>
      <Link
        href="/customers"
        className="block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-slate-300"
      >
        <p className="text-sm font-medium text-slate-500">Customers</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">{count ?? 0}</p>
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<div className="h-28 animate-pulse rounded-2xl bg-slate-200" />}
    >
      <Welcome />
    </Suspense>
  );
}
