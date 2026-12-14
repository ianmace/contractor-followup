import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/ui";
import { LoginForm } from "@/components/auth-forms";

export const metadata = { title: "Sign in · ContractorFollowUp" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Sign in"
      subtitle="Welcome back."
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-medium text-amber-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
