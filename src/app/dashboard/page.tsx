import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardHome from "@/components/dashboard/DashboardHome";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const today = new Date().toISOString().split("T")[0];
  const todayStart = `${today}T00:00:00.000Z`;
  const todayEnd = `${today}T23:59:59.999Z`;

  const [profileRes, mealsRes, workoutsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).single(),
    supabase
      .from("meals")
      .select("*, meal_items(*)")
      .eq("user_id", user.id)
      .gte("logged_at", todayStart)
      .lte("logged_at", todayEnd)
      .order("logged_at", { ascending: true }),
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", todayStart)
      .lte("logged_at", todayEnd),
  ]);

  const profile = profileRes.data;
  const meals = mealsRes.data ?? [];
  const workouts = workoutsRes.data ?? [];

  if (!profile) redirect("/onboarding");

  const totalCaloriesIn = meals.reduce(
    (sum, meal) =>
      sum + (meal.meal_items?.reduce((s: number, i: { calories: number }) => s + (i.calories ?? 0), 0) ?? 0),
    0
  );
  const totalCaloriesBurned = workouts.reduce((sum, w) => sum + (w.calories_burned ?? 0), 0);
  const totalProtein = meals.reduce(
    (sum, meal) =>
      sum + (meal.meal_items?.reduce((s: number, i: { protein_g: number }) => s + (i.protein_g ?? 0), 0) ?? 0),
    0
  );
  const totalCarbs = meals.reduce(
    (sum, meal) =>
      sum + (meal.meal_items?.reduce((s: number, i: { carbs_g: number }) => s + (i.carbs_g ?? 0), 0) ?? 0),
    0
  );
  const totalFat = meals.reduce(
    (sum, meal) =>
      sum + (meal.meal_items?.reduce((s: number, i: { fat_g: number }) => s + (i.fat_g ?? 0), 0) ?? 0),
    0
  );

  return (
    <DashboardHome
      profile={profile}
      meals={meals}
      workouts={workouts}
      totals={{
        calories_in: Math.round(totalCaloriesIn),
        calories_burned: Math.round(totalCaloriesBurned),
        protein_g: Math.round(totalProtein),
        carbs_g: Math.round(totalCarbs),
        fat_g: Math.round(totalFat),
      }}
    />
  );
}
