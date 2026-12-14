import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { Logo } from "@/components/ui";

export const metadata = { title: "Dashboard · ContractorFollowUp" };

async function Welcome() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  const businessName =
    (claims.user_metadata?.business_name as string | undefined) ?? "there";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {businessName}!</h1>
      <p className="mt-2 text-slate-600">
        You&apos;re signed in as {claims.email}. Customers, estimates, and
        automatic follow-ups will show up here soon.
      </p>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Logo />
          <form action={signOut}>
            <button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <Suspense
          fallback={<div className="h-28 animate-pulse rounded-2xl bg-slate-200" />}
        >
          <Welcome />
        </Suspense>
      </main>
    </div>
  );
}
