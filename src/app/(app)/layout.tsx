import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { AppNav, AppNavLinks } from "@/components/app-nav";
import { Logo } from "@/components/ui";

// The frame around every signed-in page: logo, menu, and sign out.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Logo />
          <form action={signOut}>
            <button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Sign out
            </button>
          </form>
        </div>
        <div className="mx-auto max-w-4xl px-4 pb-3">
          <Suspense fallback={<AppNavLinks pathname="" />}>
            <AppNav />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
