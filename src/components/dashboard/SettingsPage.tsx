"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { calculateTDEE } from "@/lib/tdee";
import type { Profile, Goal, ActivityLevel, Sex } from "@/types/database";
import { Check, Warning } from "@phosphor-icons/react";

const GOALS: { value: Goal; label: string }[] = [
  { value: "lose", label: "Perdre du poids" },
  { value: "maintain", label: "Maintenir" },
  { value: "gain", label: "Prendre de la masse" },
];

const ACTIVITIES: { value: ActivityLevel; label: string }[] = [
  { value: "sedentary", label: "Sédentaire" },
  { value: "light", label: "Léger" },
  { value: "moderate", label: "Modéré" },
  { value: "active", label: "Actif" },
  { value: "very_active", label: "Très actif" },
];

export default function SettingsPage({ profile, userEmail }: { profile: Profile; userEmail: string }) {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    first_name: profile.first_name,
    age: String(profile.age),
    sex: profile.sex as Sex,
    weight_kg: String(profile.weight_kg),
    height_cm: String(profile.height_cm),
    goal: profile.goal as Goal,
    activity_level: profile.activity_level as ActivityLevel,
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  const newTDEE = calculateTDEE({
    age: parseInt(form.age) || profile.age,
    sex: form.sex,
    weight_kg: parseFloat(form.weight_kg) || profile.weight_kg,
    height_cm: parseFloat(form.height_cm) || profile.height_cm,
    goal: form.goal,
    activity_level: form.activity_level,
  });

  async function save() {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const { error: err } = await supabase
        .from("profiles")
        .update({
          first_name: form.first_name,
          age: parseInt(form.age),
          sex: form.sex,
          weight_kg: parseFloat(form.weight_kg),
          height_cm: parseFloat(form.height_cm),
          goal: form.goal,
          activity_level: form.activity_level,
          ...newTDEE,
        })
        .eq("user_id", profile.user_id);
      if (err) throw err;

      await supabase.from("weight_logs").insert({
        user_id: profile.user_id,
        weight_kg: parseFloat(form.weight_kg),
      });

      setSuccess(true);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur de sauvegarde.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-28 md:pb-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Profil</h1>
        <p className="text-sm mt-0.5 font-mono" style={{ color: "rgba(240,244,255,0.35)" }}>{userEmail}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.07 }}
        className="glass rounded-3xl p-8 flex flex-col gap-6"
      >
        {/* Personal info */}
        <div className="flex flex-col gap-4">
          <h2 className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Informations personnelles</h2>

          <Field label="Prénom">
            <input type="text" value={form.first_name} onChange={(e) => set("first_name", e.target.value)} className="input-base" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Âge">
              <input type="number" value={form.age} onChange={(e) => set("age", e.target.value)} className="input-base" />
            </Field>
            <Field label="Sexe">
              <select value={form.sex} onChange={(e) => set("sex", e.target.value as Sex)} className="input-base">
                <option value="male">Homme</option>
                <option value="female">Femme</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Poids (kg)">
              <input type="number" step="0.1" value={form.weight_kg} onChange={(e) => set("weight_kg", e.target.value)} className="input-base" />
            </Field>
            <Field label="Taille (cm)">
              <input type="number" value={form.height_cm} onChange={(e) => set("height_cm", e.target.value)} className="input-base" />
            </Field>
          </div>
        </div>

        <div className="h-px" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* Goal */}
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Objectif</h2>
          <div className="flex gap-2 flex-wrap">
            {GOALS.map((g) => (
              <button key={g.value} onClick={() => set("goal", g.value)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={form.goal === g.value
                  ? { background: "rgba(52,211,153,0.15)", color: "#34d399", border: "1px solid rgba(52,211,153,0.35)" }
                  : { background: "rgba(255,255,255,0.05)", color: "rgba(240,244,255,0.55)", border: "1px solid rgba(255,255,255,0.08)" }
                }
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Niveau d&apos;activité</h2>
          <div className="flex gap-2 flex-wrap">
            {ACTIVITIES.map((a) => (
              <button key={a.value} onClick={() => set("activity_level", a.value)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={form.activity_level === a.value
                  ? { background: "rgba(96,165,250,0.15)", color: "#60a5fa", border: "1px solid rgba(96,165,250,0.35)" }
                  : { background: "rgba(255,255,255,0.05)", color: "rgba(240,244,255,0.55)", border: "1px solid rgba(255,255,255,0.08)" }
                }
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* TDEE preview */}
        <div className="rounded-2xl p-5" style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}>
          <p className="text-xs mb-4" style={{ color: "rgba(240,244,255,0.4)" }}>Vos nouveaux objectifs calculés</p>
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              { label: "Calories", value: `${newTDEE.tdee}`, unit: "kcal", color: "#34d399" },
              { label: "Protéines", value: `${newTDEE.protein_g}`, unit: "g", color: "#60a5fa" },
              { label: "Glucides", value: `${newTDEE.carbs_g}`, unit: "g", color: "#fbbf24" },
              { label: "Lipides", value: `${newTDEE.fat_g}`, unit: "g", color: "#fb923c" },
            ].map((m) => (
              <div key={m.label}>
                <p className="text-xl font-bold font-mono" style={{ color: m.color }}>{m.value}<span className="text-sm font-normal ml-0.5" style={{ color: "rgba(240,244,255,0.35)" }}>{m.unit}</span></p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {success && (
          <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
            <Check weight="bold" size={16} style={{ color: "#34d399" }} />
            <p className="text-sm font-medium" style={{ color: "#34d399" }}>Profil mis à jour avec succès.</p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl px-4 py-3" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
            <Warning size={16} style={{ color: "#f87171", flexShrink: 0, marginTop: 2 }} />
            <p className="text-sm" style={{ color: "#f87171" }}>{error}</p>
          </div>
        )}

        <button
          onClick={save}
          disabled={saving}
          className="btn-accent h-11 w-full flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {saving
            ? <span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" />
            : "Sauvegarder les modifications"
          }
        </button>
      </motion.div>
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
