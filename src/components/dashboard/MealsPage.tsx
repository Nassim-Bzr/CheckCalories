"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Meal, MealItem, MealType } from "@/types/database";
import { ForkKnife, Sparkle, Plus, X, Check, Warning, Camera, TextT, Trash, Image } from "@phosphor-icons/react";

type MealWithItems = Meal & { meal_items?: MealItem[] };
interface Profile { tdee: number; protein_g: number; carbs_g: number; fat_g: number }

const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Petit-déjeuner" },
  { value: "lunch", label: "Déjeuner" },
  { value: "dinner", label: "Dîner" },
  { value: "snack", label: "Collation" },
];

interface AIResult {
  items: { name: string; quantity_g: number; calories: number; protein_g: number; carbs_g: number; fat_g: number; source?: "off" | "ai" }[];
  total: { calories: number; protein_g: number; carbs_g: number; fat_g: number };
  sources?: { off: number; ai: number };
}

type InputMode = "text" | "photo";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export default function MealsPage({ meals, profile }: { meals: MealWithItems[]; profile: Profile | null }) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showForm, setShowForm] = useState(false);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [inputMode, setInputMode] = useState<InputMode>("text");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function resetForm() {
    setDescription(""); setImageFile(null); setImagePreview(null);
    setAiResult(null); setError(null); setInputMode("text");
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setAiResult(null); setError(null);
  }

  async function analyzeWithAI() {
    setAnalyzing(true); setError(null); setAiResult(null);
    try {
      let res: Response;
      if (inputMode === "photo" && imageFile) {
        const form = new FormData();
        form.append("image", imageFile);
        if (description.trim()) form.append("description", description);
        res = await fetch("/api/analyze-meal", { method: "POST", body: form });
      } else {
        if (!description.trim()) return;
        res = await fetch("/api/analyze-meal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description }),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur IA");
      setAiResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'analyse.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function saveMeal() {
    if (!aiResult) return;
    setSaving(true); setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");
      const desc = description.trim() || (imageFile ? `Photo — ${imageFile.name}` : "Repas");
      const { data: meal, error: mealErr } = await supabase.from("meals")
        .insert({ user_id: user.id, meal_type: mealType, description: desc }).select().single();
      if (mealErr) throw mealErr;
      const { error: itemsErr } = await supabase.from("meal_items")
        .insert(aiResult.items.map((item) => ({ ...item, meal_id: meal.id })));
      if (itemsErr) throw itemsErr;
      setShowForm(false); resetForm(); router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur de sauvegarde.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMeal(mealId: string) {
    setDeletingId(mealId);
    try {
      await supabase.from("meal_items").delete().eq("meal_id", mealId);
      await supabase.from("meals").delete().eq("id", mealId);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  const totalKcal = meals.reduce((sum, m) => sum + (m.meal_items?.reduce((s, i) => s + i.calories, 0) ?? 0), 0);
  const canAnalyze = inputMode === "photo" ? !!imageFile : !!description.trim();

  return (
    <div className="flex flex-col gap-6 pb-28 md:pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Repas</h1>
          <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>
            <span className="font-mono font-semibold" style={{ color: "#34d399" }}>{Math.round(totalKcal)}</span> kcal consommées
            {profile ? ` sur ${profile.tdee}` : ""}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-accent flex items-center gap-2 px-4 py-2.5 text-sm">
          <Plus weight="bold" size={15} /> Ajouter
        </button>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
            onClick={(e) => e.target === e.currentTarget && (setShowForm(false), resetForm())}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="glass-strong w-full max-w-lg rounded-3xl p-7 flex flex-col gap-5 max-h-[92dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold" style={{ color: "#f0f4ff" }}>Nouveau repas</h2>
                <button onClick={() => { setShowForm(false); resetForm(); }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                  style={{ background: "rgba(255,255,255,0.07)", color: "rgba(240,244,255,0.5)" }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Meal type */}
              <div className="flex gap-2 flex-wrap">
                {MEAL_TYPES.map((t) => (
                  <button key={t.value} onClick={() => setMealType(t.value)}
                    className="px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all"
                    style={mealType === t.value
                      ? { background: "rgba(52,211,153,0.2)", color: "#34d399", border: "1px solid rgba(52,211,153,0.35)" }
                      : { background: "rgba(255,255,255,0.06)", color: "rgba(240,244,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }
                    }
                  >{t.label}</button>
                ))}
              </div>

              {/* Mode toggle */}
              <div className="flex gap-1 p-1 rounded-2xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {[{ mode: "text" as InputMode, label: "Description", icon: TextT }, { mode: "photo" as InputMode, label: "Photo", icon: Camera }].map(({ mode, label, icon: Icon }) => (
                  <button key={mode} onClick={() => { setInputMode(mode); if (mode === "text") { setImageFile(null); setImagePreview(null); } else setDescription(""); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                    style={inputMode === mode
                      ? { background: "rgba(52,211,153,0.18)", color: "#34d399", border: "1px solid rgba(52,211,153,0.25)" }
                      : { color: "rgba(240,244,255,0.4)" }
                    }
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>

              {/* Text mode */}
              {inputMode === "text" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Décrivez votre repas</label>
                  <textarea rows={3} value={description}
                    onChange={(e) => { setDescription(e.target.value); setAiResult(null); }}
                    placeholder="Ex: Salade riz à la provençale Carrefour 250g, une pomme"
                    className="w-full rounded-xl px-4 py-3 text-sm resize-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f0f4ff", outline: "none" }}
                    onFocus={e => { e.currentTarget.style.borderColor = "#34d399"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(52,211,153,0.15)"; }}
                    onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.boxShadow = "none"; }}
                  />
                  <p className="text-xs" style={{ color: "rgba(240,244,255,0.3)" }}>Précisez la marque et la quantité pour plus de précision.</p>
                </div>
              )}

              {/* Photo mode */}
              {inputMode === "photo" && (
                <div className="flex flex-col gap-3">
                  <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                  {!imagePreview ? (
                    <button onClick={() => fileInputRef.current?.click()}
                      className="w-full h-40 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all"
                      style={{ border: "2px dashed rgba(52,211,153,0.25)", background: "rgba(52,211,153,0.04)", color: "rgba(52,211,153,0.6)" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(52,211,153,0.5)"; e.currentTarget.style.background = "rgba(52,211,153,0.08)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(52,211,153,0.25)"; e.currentTarget.style.background = "rgba(52,211,153,0.04)"; }}
                    >
                      <Image weight="duotone" size={32} />
                      <div className="text-center">
                        <p className="text-sm font-medium">Prendre une photo ou importer</p>
                        <p className="text-xs mt-0.5 opacity-70">Étiquette, assiette, produit</p>
                      </div>
                    </button>
                  ) : (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imagePreview} alt="" className="w-full h-48 object-cover rounded-2xl" style={{ border: "1px solid rgba(255,255,255,0.1)" }} />
                      <button onClick={() => { setImageFile(null); setImagePreview(null); setAiResult(null); }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
                        style={{ background: "rgba(0,0,0,0.6)", color: "#f0f4ff" }}
                      ><X size={14} /></button>
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Précision (optionnel)</label>
                    <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ex: portion de 250g" className="input-base" />
                  </div>
                </div>
              )}

              {/* Analyze */}
              {!aiResult && (
                <button onClick={analyzeWithAI} disabled={analyzing || !canAnalyze} className="btn-accent h-11 w-full flex items-center justify-center gap-2 disabled:opacity-50">
                  {analyzing
                    ? <><span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" /> Analyse en cours…</>
                    : <><Sparkle weight="fill" size={15} /> Analyser avec l&apos;IA</>
                  }
                </button>
              )}

              {error && (
                <div className="flex items-start gap-2 rounded-xl px-4 py-3" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)" }}>
                  <Warning className="flex-shrink-0 mt-0.5" size={16} style={{ color: "#f87171" }} />
                  <p className="text-sm" style={{ color: "#f87171" }}>{error}</p>
                </div>
              )}

              {/* AI Result */}
              {aiResult && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
                  <div className="rounded-2xl p-4" style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Check weight="bold" size={16} style={{ color: "#34d399" }} />
                        <p className="text-sm font-semibold" style={{ color: "#34d399" }}>Analyse terminée</p>
                      </div>
                      {aiResult.sources && (
                        <div className="flex gap-1.5">
                          {aiResult.sources.off > 0 && <span className="text-[10px] font-semibold rounded-full px-2 py-0.5" style={{ background: "rgba(96,165,250,0.15)", color: "#60a5fa" }}>OFF ×{aiResult.sources.off}</span>}
                          {aiResult.sources.ai > 0 && <span className="text-[10px] font-semibold rounded-full px-2 py-0.5" style={{ background: "rgba(167,139,250,0.15)", color: "#a78bfa" }}>IA ×{aiResult.sources.ai}</span>}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 mb-3">
                      {aiResult.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1.5">
                            <span style={{ color: "rgba(240,244,255,0.8)" }}>{item.name}</span>
                            {item.source === "off" && <span className="text-[9px] font-bold rounded px-1 py-0.5" style={{ background: "rgba(96,165,250,0.15)", color: "#60a5fa" }}>OFF</span>}
                          </div>
                          <span className="font-mono text-xs" style={{ color: "rgba(240,244,255,0.45)" }}>{item.quantity_g}g · {Math.round(item.calories)} kcal</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 grid grid-cols-4 gap-2 text-center" style={{ borderTop: "1px solid rgba(52,211,153,0.15)" }}>
                      {[
                        { label: "Calories", value: `${Math.round(aiResult.total.calories)}`, unit: "kcal", color: "#34d399" },
                        { label: "Protéines", value: `${Math.round(aiResult.total.protein_g)}`, unit: "g", color: "#60a5fa" },
                        { label: "Glucides", value: `${Math.round(aiResult.total.carbs_g)}`, unit: "g", color: "#fbbf24" },
                        { label: "Lipides", value: `${Math.round(aiResult.total.fat_g)}`, unit: "g", color: "#fb923c" },
                      ].map((m) => (
                        <div key={m.label}>
                          <p className="text-base font-bold font-mono" style={{ color: m.color }}>{m.value}<span className="text-xs font-normal ml-0.5">{m.unit}</span></p>
                          <p className="text-[10px]" style={{ color: "rgba(240,244,255,0.35)" }}>{m.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setAiResult(null)}
                      className="h-11 flex-1 rounded-xl text-sm font-medium transition-all"
                      style={{ background: "rgba(255,255,255,0.06)", color: "rgba(240,244,255,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >Recommencer</button>
                    <button onClick={saveMeal} disabled={saving}
                      className="btn-accent h-11 flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {saving ? <span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" /> : "Enregistrer"}
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }} className="flex flex-col gap-4">
        {meals.length === 0 ? (
          <EmptyState onAdd={() => setShowForm(true)} />
        ) : (
          meals.map((meal) => {
            const kcal = Math.round(meal.meal_items?.reduce((s, i) => s + i.calories, 0) ?? 0);
            const time = new Date(meal.logged_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
            return (
              <motion.div key={meal.id} variants={fadeUp} className="glass rounded-3xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(52,211,153,0.12)" }}>
                      <ForkKnife weight="fill" size={15} style={{ color: "#34d399" }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "#f0f4ff" }}>{MEAL_TYPES.find((t) => t.value === meal.meal_type)?.label}</p>
                      <p className="text-xs mt-0.5 max-w-[26ch] truncate" style={{ color: "rgba(240,244,255,0.4)" }}>{meal.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-base font-bold font-mono" style={{ color: "#34d399", textShadow: "0 0 12px rgba(52,211,153,0.4)" }}>{kcal} kcal</p>
                      <p className="text-xs font-mono" style={{ color: "rgba(240,244,255,0.3)" }}>{time}</p>
                    </div>
                    <button onClick={() => deleteMeal(meal.id)} disabled={deletingId === meal.id}
                      className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
                      style={{ color: "rgba(240,244,255,0.25)" }}
                      onMouseEnter={e => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(248,113,113,0.1)"; }}
                      onMouseLeave={e => { e.currentTarget.style.color = "rgba(240,244,255,0.25)"; e.currentTarget.style.background = "transparent"; }}
                    >
                      {deletingId === meal.id
                        ? <span className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                        : <Trash size={15} />}
                    </button>
                  </div>
                </div>
                {meal.meal_items && meal.meal_items.length > 0 && (
                  <div>
                    {meal.meal_items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between px-6 py-3 text-sm" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                        <span style={{ color: "rgba(240,244,255,0.65)" }}>{item.name}</span>
                        <div className="flex items-center gap-3 text-xs font-mono">
                          <span style={{ color: "#60a5fa" }}>P {Math.round(item.protein_g)}g</span>
                          <span style={{ color: "#fbbf24" }}>G {Math.round(item.carbs_g)}g</span>
                          <span style={{ color: "#fb923c" }}>L {Math.round(item.fat_g)}g</span>
                          <span className="font-semibold" style={{ color: "#34d399" }}>{Math.round(item.calories)} kcal</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </motion.div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 gap-5">
      <div className="w-16 h-16 rounded-3xl flex items-center justify-center" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
        <ForkKnife weight="duotone" size={28} style={{ color: "#34d399" }} />
      </div>
      <div className="text-center">
        <p className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Aucun repas aujourd&apos;hui</p>
        <p className="text-sm mt-1 max-w-[32ch]" style={{ color: "rgba(240,244,255,0.4)" }}>Décrivez votre repas ou prenez en photo l&apos;étiquette nutritionnelle.</p>
      </div>
      <button onClick={onAdd} className="btn-accent flex items-center gap-2 px-5 py-2.5 text-sm">
        <Plus weight="bold" size={15} /> Ajouter mon premier repas
      </button>
    </motion.div>
  );
}
