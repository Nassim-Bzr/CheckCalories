import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import HistoryPage from "@/components/dashboard/HistoryPage";

export default async function History() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [weightRes, profileRes] = await Promise.all([
    supabase
      .from("weight_logs")
      .select("weight_kg, logged_at")
      .eq("user_id", user.id)
      .gte("logged_at", thirtyDaysAgo)
      .order("logged_at", { ascending: true }),
    supabase
      .from("profiles")
      .select("tdee, goal, weight_kg")
      .eq("user_id", user.id)
      .single(),
  ]);

  return (
    <HistoryPage
      weightLogs={weightRes.data ?? []}
      profile={profileRes.data}
    />
  );
}
