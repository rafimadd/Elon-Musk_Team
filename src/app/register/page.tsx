import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a free Rakitin account to save PC builds and track market prices.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  if (user) redirect("/builds");

  const next = params.next && params.next.startsWith("/") ? params.next : "/builder";

  return (
    <div className="container-page flex min-h-[calc(100vh-68px)] items-center justify-center py-12">
      <AuthForm mode="register" next={next} />
    </div>

  );
}
