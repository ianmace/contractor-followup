import Link from "next/link";
import { AuthCard } from "@/components/ui";
import { SignUpForm } from "@/components/auth-forms";

export const metadata = { title: "Create account · ContractorFollowUp" };

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Start tracking estimates and following up automatically."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-amber-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthCard>
  );
}
