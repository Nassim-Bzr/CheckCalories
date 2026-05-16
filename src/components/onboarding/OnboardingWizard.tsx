"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { calculateTDEE } from "@/lib/tdee";
import type { Sex, Goal, ActivityLevel } from "@/types/database";
import { ArrowRight, ArrowLeft, Check, Leaf } from "@phosphor-icons/react";
import AnimatedBackground from "@/components/ui/AnimatedBackground";

interface FormData {
  first_name: string;
  age: string;
  sex: Sex;
  weight_kg: string;
  height_cm: string;
  goal: Goal;
  activity_level: ActivityLevel;
}

const GOALS: { value: Goal; label: string; desc: string }[] = [
  { value: "lose", label: "Perdre du poids", desc: "Déficit calorique contrôlé" },
  { value: "maintain", label: "Maintenir", desc: "Équilibre et stabilité" },
  { value: "gain", label: "Prendre de la masse", desc: "Surplus calorique progressif" },
];

const ACTIVITIES: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: "sedentary", label: "Sédentaire", desc: "Peu ou pas d'exercice" },
  { value: "light", label: "Léger", desc: "1–3 jours/semaine" },
  { value: "moderate", label: "Modéré", desc: "3–5 jours/semaine" },
  { value: "active", label: "Actif", desc: "6–7 jours/semaine" },
  { value: "very_active", label: "Très actif", desc: "Sport + travail physique" },
];

const STEPS = ["Identité", "Objectif", "Activité", "Récap"];

export default function OnboardingWizard() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    first_name: "",
    age: "",
    sex: "male",
    weight_kg: "",
    height_cm: "",
    goal: "maintain",
    activity_level: "moderate",
  });

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const tdeeResult = calculateTDEE({
    age: parseInt(form.age) || 25,
    sex: form.sex,
    weight_kg: parseFloat(form.weight_kg) || 70,
    height_cm: parseFloat(form.height_cm) || 175,
    activity_level: form.activity_level,
    goal: form.goal,
  });

  async function handleFinish() {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { error: profileError } = await supabase.from("profiles").upsert({
        user_id: user.id,
        first_name: form.first_name,
        age: parseInt(form.age),
        sex: form.sex,
        weight_kg: parseFloat(form.weight_kg),
        height_cm: parseFloat(form.height_cm),
        goal: form.goal,
        activity_level: form.activity_level,
        ...tdeeResult,
      });

      if (profileError) throw new Error(profileError.message + " | code: " + profileError.code);

      await supabase.from("weight_logs").insert({
        user_id: user.id,
        weight_kg: parseFloat(form.weight_kg),
      });

      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-12">
      <AnimatedBackground />

      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10">
        <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 20px rgba(52,211,153,0.4)" }}>
          <Leaf weight="fill" className="text-white" size={17} />
        </div>
        <span className="text-lg font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>CoachCalories</span>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all"
              style={i < step
                ? { background: "#34d399", color: "#052e16", boxShadow: "0 0 12px rgba(52,211,153,0.5)" }
                : i === step
                ? { background: "rgba(52,211,153,0.2)", color: "#34d399", border: "1px solid rgba(52,211,153,0.4)" }
                : { background: "rgba(255,255,255,0.07)", color: "rgba(240,244,255,0.3)", border: "1px solid rgba(255,255,255,0.1)" }
              }
            >
              {i < step ? <Check weight="bold" size={12} /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-8 h-px transition-all" style={{ background: i < step ? "rgba(52,211,153,0.5)" : "rgba(255,255,255,0.1)" }} />
            )}
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="glass-strong w-full max-w-md rounded-3xl p-8 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            {step === 0 && <StepIdentity form={form} set={set} />}
            {step === 1 && <StepGoal form={form} set={set} />}
            {step === 2 && <StepActivity form={form} set={set} />}
            {step === 3 && <StepRecap form={form} tdeeResult={tdeeResult} />}
          </motion.div>
        </AnimatePresence>

        {error && (
          <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)}
              className="h-11 px-5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all active:scale-[0.97]"
              style={{ background: "rgba(255,255,255,0.07)", color: "rgba(240,244,255,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <ArrowLeft size={16} /> Retour
            </button>
          )}
          <button
            onClick={() => (step < 3 ? setStep(step + 1) : handleFinish())}
            disabled={loading}
            className="btn-accent h-11 flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading
              ? <span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" />
              : step < 3 ? <>Continuer <ArrowRight weight="bold" size={15} /></> : <>Commencer <ArrowRight weight="bold" size={15} /></>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

function StepIdentity({ form, set }: { form: FormData; set: <K extends keyof FormData>(k: K, v: FormData[K]) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Votre profil</h2>
        <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>Ces données servent à calculer vos besoins caloriques.</p>
      </div>
      <div className="flex flex-col gap-4">
        <Field label="Prénom">
          <input type="text" value={form.first_name} onChange={(e) => set("first_name", e.target.value)} placeholder="Votre prénom" className="input-base" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Âge"><input type="number" min={10} max={100} value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="25" className="input-base" /></Field>
          <Field label="Sexe">
            <select value={form.sex} onChange={(e) => set("sex", e.target.value as Sex)} className="input-base">
              <option value="male">Homme</option>
              <option value="female">Femme</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Poids (kg)"><input type="number" step="0.1" min={30} value={form.weight_kg} onChange={(e) => set("weight_kg", e.target.value)} placeholder="75" className="input-base" /></Field>
          <Field label="Taille (cm)"><input type="number" min={100} value={form.height_cm} onChange={(e) => set("height_cm", e.target.value)} placeholder="175" className="input-base" /></Field>
        </div>
      </div>
    </div>
  );
}

function StepGoal({ form, set }: { form: FormData; set: <K extends keyof FormData>(k: K, v: FormData[K]) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Votre objectif</h2>
        <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>Choisissez ce que vous voulez accomplir.</p>
      </div>
      <div className="flex flex-col gap-2">
        {GOALS.map((g) => (
          <button key={g.value} onClick={() => set("goal", g.value)}
            className="w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all"
            style={form.goal === g.value
              ? { background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.35)" }
              : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }
            }
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: form.goal === g.value ? "#34d399" : "#f0f4ff" }}>{g.label}</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>{g.desc}</p>
            </div>
            {form.goal === g.value && <Check weight="bold" size={18} style={{ color: "#34d399" }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepActivity({ form, set }: { form: FormData; set: <K extends keyof FormData>(k: K, v: FormData[K]) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Niveau d&apos;activité</h2>
        <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>En dehors de vos séances suivies dans l&apos;app.</p>
      </div>
      <div className="flex flex-col gap-2">
        {ACTIVITIES.map((a) => (
          <button key={a.value} onClick={() => set("activity_level", a.value)}
            className="w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all"
            style={form.activity_level === a.value
              ? { background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.35)" }
              : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }
            }
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: form.activity_level === a.value ? "#34d399" : "#f0f4ff" }}>{a.label}</p>
              <p className="text-xs" style={{ color: "rgba(240,244,255,0.4)" }}>{a.desc}</p>
            </div>
            {form.activity_level === a.value && <Check weight="bold" size={18} style={{ color: "#34d399" }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepRecap({ form, tdeeResult }: { form: FormData; tdeeResult: { tdee: number; protein_g: number; carbs_g: number; fat_g: number } }) {
  const goalLabels: Record<Goal, string> = { lose: "Perte de poids", maintain: "Maintien", gain: "Prise de masse" };
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Prêt, {form.first_name || "vous"} !</h2>
        <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>Voici vos objectifs quotidiens calculés.</p>
      </div>
      <div className="rounded-2xl p-6 text-center" style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
        <p className="text-xs mb-1" style={{ color: "rgba(240,244,255,0.45)" }}>Apport calorique quotidien</p>
        <p className="text-5xl font-bold font-mono tracking-tight" style={{ color: "#34d399", textShadow: "0 0 30px rgba(52,211,153,0.5)" }}>{tdeeResult.tdee}</p>
        <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>kcal / jour · {goalLabels[form.goal]}</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Protéines", value: tdeeResult.protein_g, color: "#60a5fa", bg: "rgba(96,165,250,0.1)", border: "rgba(96,165,250,0.2)" },
          { label: "Glucides", value: tdeeResult.carbs_g, color: "#fbbf24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.2)" },
          { label: "Lipides", value: tdeeResult.fat_g, color: "#fb923c", bg: "rgba(251,146,60,0.1)", border: "rgba(251,146,60,0.2)" },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl p-4 text-center" style={{ background: m.bg, border: `1px solid ${m.border}` }}>
            <p className="text-2xl font-bold font-mono" style={{ color: m.color }}>{m.value}g</p>
            <p className="text-xs font-medium mt-0.5" style={{ color: "rgba(240,244,255,0.5)" }}>{m.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-center" style={{ color: "rgba(240,244,255,0.3)" }}>Ces valeurs sont recalculées automatiquement si vous mettez à jour votre profil.</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.65)" }}>{label}</label>
      {children}
    </div>
  );
}
