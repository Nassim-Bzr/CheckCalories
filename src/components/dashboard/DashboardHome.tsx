"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { Profile, Meal, Workout } from "@/types/database";
import { ForkKnife, Barbell, Lightning, Plus, Fire, Gear } from "@phosphor-icons/react";
import CalorieRing from "@/components/ui/CalorieRing";
import MacroBar from "@/components/ui/MacroBar";

interface Totals {
  calories_in: number;
  calories_burned: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

interface Props {
  profile: Profile;
  meals: (Meal & { meal_items?: { calories: number; protein_g: number; carbs_g: number; fat_g: number; name: string }[] })[];
  workouts: Workout[];
  totals: Totals;
}

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Petit-déjeuner",
  lunch: "Déjeuner",
  dinner: "Dîner",
  snack: "Collation",
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export default function DashboardHome({ profile, meals, workouts, totals }: Props) {
  const netCalories = totals.calories_in - totals.calories_burned;
  const remaining = profile.tdee - netCalories;
  const over = netCalories > profile.tdee;
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 pb-28 md:pb-8"
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="flex items-start justify-between pt-2">
        <div>
          <p className="text-sm capitalize" style={{ color: "rgba(240,244,255,0.45)" }}>{today}</p>
          <h1 className="text-3xl font-semibold tracking-tight mt-0.5" style={{ color: "#f0f4ff" }}>
            Bonjour, {profile.first_name}
          </h1>
        </div>
        <motion.div
          variants={fadeUp}
          className="hidden sm:flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
          style={over
            ? { background: "rgba(251,191,36,0.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,0.25)" }
            : { background: "rgba(52,211,153,0.12)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)" }
          }
        >
          <Fire weight="fill" size={12} />
          {over ? `+${Math.abs(remaining)} kcal dépassé` : `${remaining} kcal restantes`}
        </motion.div>
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Calorie ring card */}
        <motion.div
          variants={fadeUp}
          className="glass rounded-3xl p-7 flex flex-col items-center gap-6 lg:col-span-1"
        >
          <CalorieRing consumed={netCalories} goal={profile.tdee} burned={totals.calories_burned} />
          <div className="w-full flex flex-col gap-3.5">
            <MacroBar label="Protéines" value={totals.protein_g} max={profile.protein_g} color="#60a5fa" />
            <MacroBar label="Glucides" value={totals.carbs_g} max={profile.carbs_g} color="#fbbf24" />
            <MacroBar label="Lipides" value={totals.fat_g} max={profile.fat_g} color="#fb923c" />
          </div>
        </motion.div>

        {/* Right column */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* Meals card */}
          <motion.div variants={fadeUp} className="glass rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: "rgba(52,211,153,0.15)" }}>
                  <ForkKnife weight="fill" size={14} style={{ color: "#34d399" }} />
                </div>
                <h2 className="text-sm font-semibold" style={{ color: "#f0f4ff" }}>Repas du jour</h2>
              </div>
              <Link href="/dashboard/meals"
                className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-xl transition-all"
                style={{ color: "#34d399", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}
              >
                <Plus weight="bold" size={13} /> Ajouter
              </Link>
            </div>

            {meals.length === 0 ? (
              <EmptyRow href="/dashboard/meals" label="Aucun repas enregistré aujourd'hui" />
            ) : (
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                {meals.map((meal) => {
                  const kcal = Math.round(meal.meal_items?.reduce((s, i) => s + i.calories, 0) ?? 0);
                  const time = new Date(meal.logged_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
                  return (
                    <div key={meal.id} className="flex items-center justify-between px-6 py-3.5"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#34d399", boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
                        <div>
                          <p className="text-sm font-medium" style={{ color: "#f0f4ff" }}>{MEAL_LABELS[meal.meal_type]}</p>
                          <p className="text-xs mt-0.5 max-w-[28ch] truncate" style={{ color: "rgba(240,244,255,0.4)" }}>{meal.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <span className="text-xs font-mono" style={{ color: "rgba(240,244,255,0.35)" }}>{time}</span>
                        <span className="text-sm font-bold font-mono" style={{ color: "#34d399" }}>{kcal} kcal</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Workouts card */}
          <motion.div variants={fadeUp} className="glass rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: "rgba(96,165,250,0.15)" }}>
                  <Barbell weight="fill" size={14} style={{ color: "#60a5fa" }} />
                </div>
                <h2 className="text-sm font-semibold" style={{ color: "#f0f4ff" }}>Séances du jour</h2>
              </div>
              <Link href="/dashboard/workouts"
                className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-xl transition-all"
                style={{ color: "#60a5fa", background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)" }}
              >
                <Plus weight="bold" size={13} /> Ajouter
              </Link>
            </div>

            {workouts.length === 0 ? (
              <EmptyRow href="/dashboard/workouts" label="Aucune séance enregistrée aujourd'hui" />
            ) : (
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                {workouts.map((w) => (
                  <div key={w.id} className="flex items-center justify-between px-6 py-3.5"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#60a5fa", boxShadow: "0 0 6px rgba(96,165,250,0.6)" }} />
                      <div>
                        <p className="text-sm font-medium capitalize" style={{ color: "#f0f4ff" }}>{w.workout_type}</p>
                        {w.muscles_worked?.length > 0 && (
                          <p className="text-xs mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>{w.muscles_worked.join(" · ")}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <span className="text-xs font-mono" style={{ color: "rgba(240,244,255,0.35)" }}>{w.duration_min} min</span>
                      <span className="text-sm font-bold font-mono" style={{ color: "#60a5fa" }}>−{w.calories_burned} kcal</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Quick actions */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/dashboard/meals", label: "Ajouter un repas", icon: ForkKnife, color: "#34d399", bg: "rgba(52,211,153,0.1)", border: "rgba(52,211,153,0.2)" },
          { href: "/dashboard/workouts", label: "Enregistrer une séance", icon: Barbell, color: "#60a5fa", bg: "rgba(96,165,250,0.1)", border: "rgba(96,165,250,0.2)" },
          { href: "/dashboard/history", label: "Voir la progression", icon: Lightning, color: "#fbbf24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.2)" },
          { href: "/dashboard/settings", label: "Modifier le profil", icon: Gear, color: "rgba(240,244,255,0.6)", bg: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.1)" },
        ].map(({ href, label, icon: Icon, color, bg, border }) => (
          <Link key={href} href={href}
            className="flex items-center gap-3 rounded-2xl px-4 py-4 transition-all hover:-translate-y-0.5 active:scale-[0.97]"
            style={{ background: bg, border: `1px solid ${border}`, backdropFilter: "blur(12px)" }}
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
              <Icon weight="duotone" size={16} style={{ color }} />
            </div>
            <span className="text-sm font-medium leading-tight" style={{ color: "rgba(240,244,255,0.8)" }}>{label}</span>
          </Link>
        ))}
      </motion.div>
    </motion.div>
  );
}

function EmptyRow({ href, label }: { href: string; label: string }) {
  return (
    <div className="px-6 py-8 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <p className="text-sm" style={{ color: "rgba(240,244,255,0.35)" }}>{label}.{" "}
        <Link href={href} className="font-medium hover:underline" style={{ color: "#34d399" }}>Ajouter</Link>
      </p>
    </div>
  );
}

