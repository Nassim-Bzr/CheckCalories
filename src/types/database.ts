export type Goal = "lose" | "maintain" | "gain";
export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type WorkoutType =
  | "weightlifting"
  | "swimming"
  | "running"
  | "cycling"
  | "tennis"
  | "paddle"
  | "other";

export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "glutes"
  | "abs"
  | "calves"
  | "forearms"
  | "full_body";

export interface Profile {
  id: string;
  user_id: string;
  first_name: string;
  age: number;
  sex: Sex;
  weight_kg: number;
  height_cm: number;
  goal: Goal;
  activity_level: ActivityLevel;
  tdee: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  created_at: string;
  updated_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  logged_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_type: MealType;
  description: string;
  logged_at: string;
  meal_items?: MealItem[];
}

export interface MealItem {
  id: string;
  meal_id: string;
  name: string;
  quantity_g: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface Workout {
  id: string;
  user_id: string;
  workout_type: WorkoutType;
  muscles_worked: MuscleGroup[];
  duration_min: number;
  calories_burned: number;
  notes: string | null;
  logged_at: string;
}

export interface DailyLog {
  date: string;
  total_calories_in: number;
  total_calories_burned: number;
  net_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meals: Meal[];
  workouts: Workout[];
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "user_id" | "created_at">>;
      };
      weight_logs: {
        Row: WeightLog;
        Insert: Omit<WeightLog, "id">;
        Update: Partial<Omit<WeightLog, "id" | "user_id">>;
      };
      meals: {
        Row: Meal;
        Insert: Omit<Meal, "id" | "meal_items">;
        Update: Partial<Omit<Meal, "id" | "user_id">>;
      };
      meal_items: {
        Row: MealItem;
        Insert: Omit<MealItem, "id">;
        Update: Partial<Omit<MealItem, "id" | "meal_id">>;
      };
      workouts: {
        Row: Workout;
        Insert: Omit<Workout, "id">;
        Update: Partial<Omit<Workout, "id" | "user_id">>;
      };
    };
  };
};
