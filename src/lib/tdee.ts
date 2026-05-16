import type { Sex, Goal, ActivityLevel } from "@/types/database";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  lose: -500,
  maintain: 0,
  gain: 300,
};

export function calculateTDEE(params: {
  age: number;
  sex: Sex;
  weight_kg: number;
  height_cm: number;
  activity_level: ActivityLevel;
  goal: Goal;
}) {
  const { age, sex, weight_kg, height_cm, activity_level, goal } = params;

  // Mifflin-St Jeor
  const bmr =
    sex === "male"
      ? 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
      : 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;

  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[activity_level] + GOAL_ADJUSTMENTS[goal]);

  // Macros: 30% protein, 40% carbs, 30% fat
  const protein_g = Math.round((tdee * 0.3) / 4);
  const carbs_g = Math.round((tdee * 0.4) / 4);
  const fat_g = Math.round((tdee * 0.3) / 9);

  return { tdee: Math.max(tdee, 1200), protein_g, carbs_g, fat_g };
}

export function estimateCaloriesBurned(params: {
  workout_type: string;
  duration_min: number;
  weight_kg: number;
}): number {
  const { workout_type, duration_min, weight_kg } = params;

  // MET values
  const MET: Record<string, number> = {
    weightlifting: 5.0,
    running: 9.8,
    swimming: 8.0,
    cycling: 7.5,
    tennis: 7.3,
    paddle: 6.0,
    other: 5.0,
  };

  const met = MET[workout_type] ?? 5.0;
  return Math.round((met * weight_kg * duration_min) / 60);
}
