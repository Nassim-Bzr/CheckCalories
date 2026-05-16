"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { estimateCaloriesBurned } from "@/lib/tdee";
import type { Workout, WorkoutType, MuscleGroup } from "@/types/database";
import { Barbell, Plus, X, Fire, Timer } from "@phosphor-icons/react";

const WORKOUT_TYPES: { value: WorkoutType; label: string }[] = [
  { value: "weightlifting", label: "Musculation" },
  { value: "running", label: "Course" },
  { value: "swimming", label: "Natation" },
  { value: "cycling", label: "Vélo" },
  { value: "tennis", label: "Tennis" },
  { value: "paddle", label: "Paddle" },
  { value: "other", label: "Autre" },
];

const MUSCLES: { value: MuscleGroup; label: string }[] = [
  { value: "chest", label: "Pectoraux" },
  { value: "back", label: "Dos" },
  { value: "shoulders", label: "Épaules" },
  { value: "biceps", label: "Biceps" },
  { value: "triceps", label: "Triceps" },
  { value: "legs", label: "Jambes" },
  { value: "glutes", label: "Fessiers" },
  { value: "abs", label: "Abdos" },
  { value: "calves", label: "Mollets" },
  { value: "forearms", label: "Avant-bras" },
  { value: "full_body", label: "Full Body" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export default function WorkoutsPage({ workouts, userWeightKg }: { workouts: Workout[]; userWeightKg: number }) {
  const router = useRouter();
  const supabase = createClient();

  const [showForm, setShowForm] = useState(false);
  const [workoutType, setWorkoutType] = useState<WorkoutType>("weightlifting");
  const [muscles, setMuscles] = useState<MuscleGroup[]>([]);
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estimatedKcal = duration
    ? estimateCaloriesBurned({ workout_type: workoutType, duration_min: parseInt(duration), weight_kg: userWeightKg })
    : 0;

  function toggleMuscle(m: MuscleGroup) {
    setMuscles((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  }

  async function saveWorkout() {
    if (!duration || parseInt(duration) <= 0) return;
    setSaving(true); setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");
      const { error: err } = await supabase.from("workouts").insert({
        user_id: user.id, workout_type: workoutType, muscles_worked: muscles,
        duration_min: parseInt(duration), calories_burned: estimatedKcal, notes: notes || null,
      });
      if (err) throw err;
      setShowForm(false); setDuration(""); setMuscles([]); setNotes("");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur de sauvegarde.");
    } finally {
      setSaving(false);
    }
  }

  const totalBurned = workouts.reduce((s, w) => s + w.calories_burned, 0);

  return (
    <div className="flex flex-col gap-6 pb-28 md:pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Séances</h1>
          <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>
            {totalBurned > 0 ? <><span className="font-mono font-semibold" style={{ color: "#60a5fa" }}>{totalBurned}</span> kcal brûlées aujourd&apos;hui</> : "Aucune séance enregistrée"}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-accent flex items-center gap-2 px-4 py-2.5 text-sm">
          <Plus weight="bold" size={15} /> Nouvelle séance
        </button>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
            onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="glass-strong w-full max-w-lg rounded-3xl p-7 flex flex-col gap-5 max-h-[90dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold" style={{ color: "#f0f4ff" }}>Nouvelle séance</h2>
                <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.07)", color: "rgba(240,244,255,0.5)" }}>
                  <X size={18} />
                </button>
              </div>

              {/* Workout type */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Type d&apos;activité</label>
                <div className="grid grid-cols-2 gap-2">
                  {WORKOUT_TYPES.map((t) => (
                    <button key={t.value} onClick={() => { setWorkoutType(t.value); setMuscles([]); }}
                      className="py-3 px-4 rounded-2xl text-sm font-medium text-left transition-all"
                      style={workoutType === t.value
                        ? { background: "rgba(96,165,250,0.15)", color: "#60a5fa", border: "1px solid rgba(96,165,250,0.3)" }
                        : { background: "rgba(255,255,255,0.05)", color: "rgba(240,244,255,0.6)", border: "1px solid rgba(255,255,255,0.08)" }
                      }
                    >{t.label}</button>
                  ))}
                </div>
              </div>

              {/* Muscles */}
              {workoutType === "weightlifting" && (
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Muscles travaillés</label>
                  <div className="flex flex-wrap gap-2">
                    {MUSCLES.map((m) => (
                      <button key={m.value} onClick={() => toggleMuscle(m.value)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                        style={muscles.includes(m.value)
                          ? { background: "rgba(96,165,250,0.18)", color: "#60a5fa", border: "1px solid rgba(96,165,250,0.3)" }
                          : { background: "rgba(255,255,255,0.05)", color: "rgba(240,244,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }
                        }
                      >{m.label}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Duration */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Durée (minutes)</label>
                <input type="number" min={1} max={480} value={duration} onChange={(e) => setDuration(e.target.value)}
                  placeholder="60" className="input-base" />
              </div>

              {/* Estimated kcal */}
              {estimatedKcal > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3"
                  style={{ background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)" }}
                >
                  <Fire weight="fill" size={20} style={{ color: "#60a5fa" }} />
                  <div>
                    <p className="text-sm font-bold font-mono" style={{ color: "#60a5fa" }}>~{estimatedKcal} kcal brûlées</p>
                    <p className="text-xs" style={{ color: "rgba(96,165,250,0.7)" }}>Estimation basée sur votre poids et la durée</p>
                  </div>
                </motion.div>
              )}

              {/* Notes */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Notes (optionnel)</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Remarques sur la séance…"
                  className="w-full rounded-xl px-4 py-3 text-sm resize-none"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f0f4ff", outline: "none" }}
                />
              </div>

              {error && <p className="text-sm rounded-xl px-4 py-3" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", color: "#f87171" }}>{error}</p>}

              <button onClick={saveWorkout} disabled={saving || !duration} className="btn-accent h-11 w-full flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" /> : "Enregistrer la séance"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workouts list */}
      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }} className="flex flex-col gap-4">
        {workouts.length === 0 ? <WorkoutEmptyState onAdd={() => setShowForm(true)} /> : (
          workouts.map((w) => (
            <motion.div key={w.id} variants={fadeUp} className="glass rounded-3xl px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(96,165,250,0.12)" }}>
                  <Barbell weight="fill" size={18} style={{ color: "#60a5fa" }} />
                </div>
                <div>
                  <p className="text-sm font-semibold capitalize" style={{ color: "#f0f4ff" }}>
                    {WORKOUT_TYPES.find((t) => t.value === w.workout_type)?.label ?? w.workout_type}
                  </p>
                  {w.muscles_worked?.length > 0 && (
                    <p className="text-xs mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>
                      {w.muscles_worked.map((m) => MUSCLES.find((x) => x.value === m)?.label ?? m).join(" · ")}
                    </p>
                  )}
                  {w.notes && <p className="text-xs italic mt-0.5" style={{ color: "rgba(240,244,255,0.3)" }}>{w.notes}</p>}
                </div>
              </div>
              <div className="flex items-center gap-5 flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <Timer size={14} style={{ color: "rgba(240,244,255,0.35)" }} />
                  <span className="text-sm font-mono" style={{ color: "rgba(240,244,255,0.5)" }}>{w.duration_min} min</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Fire weight="fill" size={14} style={{ color: "#60a5fa" }} />
                  <span className="text-sm font-bold font-mono" style={{ color: "#60a5fa", textShadow: "0 0 10px rgba(96,165,250,0.4)" }}>−{w.calories_burned}</span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}

function WorkoutEmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 gap-5">
      <div className="w-16 h-16 rounded-3xl flex items-center justify-center" style={{ background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)" }}>
        <Barbell weight="duotone" size={28} style={{ color: "#60a5fa" }} />
      </div>
      <div className="text-center">
        <p className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Aucune séance aujourd&apos;hui</p>
        <p className="text-sm mt-1 max-w-[32ch]" style={{ color: "rgba(240,244,255,0.4)" }}>Enregistrez votre séance pour mettre à jour votre bilan calorique.</p>
      </div>
      <button onClick={onAdd} className="btn-accent flex items-center gap-2 px-5 py-2.5 text-sm">
        <Plus weight="bold" size={15} /> Enregistrer une séance
      </button>
    </motion.div>
  );
}
