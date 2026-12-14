import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-16">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-2xl font-bold text-slate-900">
          ⚡
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          ContractorFollowUp
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Keep track of every estimate and automatically follow up with
          customers who haven&apos;t replied.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/signup" className={`${buttonClass} sm:w-auto`}>
            Create an account
          </Link>
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-100 sm:w-auto"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
