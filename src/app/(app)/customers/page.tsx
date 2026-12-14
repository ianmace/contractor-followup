import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { buttonClass } from "@/components/ui";

export const metadata = { title: "Customers · ContractorFollowUp" };

async function CustomerList({ searchParams }: PageProps<"/customers">) {
  const params = await searchParams;
  const raw = typeof params.q === "string" ? params.q : "";
  // Remove characters that have special meaning in the search filter.
  const q = raw.replace(/[%,()*\\]/g, " ").trim();

  const supabase = await createClient();
  let query = supabase
    .from("customers")
    .select("id, name, phone, email, address")
    .order("name");
  if (q) {
    const like = `%${q}%`;
    query = query.or(
      `name.ilike.${like},phone.ilike.${like},email.ilike.${like},address.ilike.${like}`,
    );
  }
  const { data: customers, error } = await query;

  return (
    <>
      <form className="mb-4 flex gap-2" role="search">
        <input
          name="q"
          type="search"
          defaultValue={raw}
          placeholder="Search by name, phone, email, or address"
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
        />
        <button className="rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100">
          Search
        </button>
      </form>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
          We couldn&apos;t load your customers. Please refresh the page.
        </p>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-slate-600">
            {q ? `No customers match "${raw}".` : "You haven't added any customers yet."}
          </p>
          {!q && (
            <Link href="/customers/new" className={`${buttonClass} mt-4 sm:w-auto`}>
              Add your first customer
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {customers.map((c) => (
            <li key={c.id}>
              <Link href={`/customers/${c.id}`} className="block px-4 py-3 hover:bg-slate-50">
                <p className="font-semibold text-slate-900">{c.name}</p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {[c.phone, c.email].filter(Boolean).join(" · ") || "No contact info yet"}
                </p>
                {c.address && <p className="text-sm text-slate-500">{c.address}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function CustomersPage(props: PageProps<"/customers">) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
        <Link href="/customers/new" className={`${buttonClass} w-auto`}>
          + Add customer
        </Link>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-200" />}>
        <CustomerList {...props} />
      </Suspense>
    </div>
  );
}
