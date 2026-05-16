import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import WorkoutsPage from "@/components/dashboard/WorkoutsPage";

export default async function Workouts() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const today = new Date().toISOString().split("T")[0];

  const [workoutsRes, profileRes] = await Promise.all([
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", `${today}T00:00:00.000Z`)
      .lte("logged_at", `${today}T23:59:59.999Z`)
      .order("logged_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("weight_kg")
      .eq("user_id", user.id)
      .single(),
  ]);

  return <WorkoutsPage workouts={workoutsRes.data ?? []} userWeightKg={profileRes.data?.weight_kg ?? 75} />;
}
