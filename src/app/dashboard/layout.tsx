import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AppNav from "@/components/dashboard/AppNav";
import AnimatedBackground from "@/components/ui/AnimatedBackground";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!profile) redirect("/onboarding");

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <AnimatedBackground />
      <AppNav profile={profile} />
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 lg:px-16 py-8">
        {children}
      </main>
    </div>
  );
}
