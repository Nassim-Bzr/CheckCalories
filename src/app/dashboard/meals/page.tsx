import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import MealsPage from "@/components/dashboard/MealsPage";

export default async function Meals() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const today = new Date().toISOString().split("T")[0];

  const { data: meals } = await supabase
    .from("meals")
    .select("*, meal_items(*)")
    .eq("user_id", user.id)
    .gte("logged_at", `${today}T00:00:00.000Z`)
    .lte("logged_at", `${today}T23:59:59.999Z`)
    .order("logged_at", { ascending: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("tdee, protein_g, carbs_g, fat_g")
    .eq("user_id", user.id)
    .single();

  return <MealsPage meals={meals ?? []} profile={profile} />;
}
