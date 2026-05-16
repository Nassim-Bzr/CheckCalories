"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Goal } from "@/types/database";
import { ChartLineUp, Plus, TrendDown, TrendUp, Minus } from "@phosphor-icons/react";

interface WeightLog { weight_kg: number; logged_at: string }
interface Profile { tdee: number; goal: Goal; weight_kg: number }

const GOAL_LABEL: Record<Goal, string> = {
  lose: "Perte de poids",
  maintain: "Maintien",
  gain: "Prise de masse",
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export default function HistoryPage({ weightLogs, profile }: { weightLogs: WeightLog[]; profile: Profile | null }) {
  const router = useRouter();
  const supabase = createClient();
  const [newWeight, setNewWeight] = useState("");
  const [saving, setSaving] = useState(false);

  const latest = weightLogs[weightLogs.length - 1];
  const first = weightLogs[0];
  const delta = latest && first ? +(latest.weight_kg - first.weight_kg).toFixed(1) : null;

  async function logWeight() {
    if (!newWeight || parseFloat(newWeight) <= 0) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from("weight_logs").insert({ user_id: user.id, weight_kg: parseFloat(newWeight) });
      setNewWeight("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const maxW = weightLogs.length ? Math.max(...weightLogs.map((l) => l.weight_kg)) : 100;
  const minW = weightLogs.length ? Math.min(...weightLogs.map((l) => l.weight_kg)) : 50;
  const range = maxW - minW || 1;

  const stats = [
    {
      label: "Poids actuel",
      value: latest ? `${latest.weight_kg} kg` : profile ? `${profile.weight_kg} kg` : "—",
      icon: ChartLineUp,
      color: "#34d399",
      bg: "rgba(52,211,153,0.1)",
      border: "rgba(52,211,153,0.2)",
    },
    {
      label: "Évolution (30j)",
      value: delta !== null ? `${delta > 0 ? "+" : ""}${delta} kg` : "—",
      icon: delta === null ? Minus : delta > 0 ? TrendUp : TrendDown,
      color: delta === null ? "rgba(240,244,255,0.5)" : delta > 0 ? "#fbbf24" : "#34d399",
      bg: delta === null ? "rgba(255,255,255,0.06)" : delta > 0 ? "rgba(251,191,36,0.1)" : "rgba(52,211,153,0.1)",
      border: delta === null ? "rgba(255,255,255,0.1)" : delta > 0 ? "rgba(251,191,36,0.2)" : "rgba(52,211,153,0.2)",
    },
    {
      label: "Objectif",
      value: profile ? GOAL_LABEL[profile.goal] : "—",
      icon: ChartLineUp,
      color: "#60a5fa",
      bg: "rgba(96,165,250,0.1)",
      border: "rgba(96,165,250,0.2)",
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-28 md:pb-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>Historique</h1>
        <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.4)" }}>Évolution sur les 30 derniers jours</p>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.07 } } }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} variants={fadeUp}
              className="glass rounded-3xl px-6 py-5"
            >
              <div className="w-9 h-9 rounded-2xl flex items-center justify-center mb-4" style={{ background: stat.bg, border: `1px solid ${stat.border}` }}>
                <Icon weight="duotone" size={18} style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-bold font-mono" style={{ color: stat.color }}>{stat.value}</p>
              <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.4)" }}>{stat.label}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Weight chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="glass rounded-3xl p-7"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold" style={{ color: "#f0f4ff" }}>Évolution du poids</h2>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              min="30"
              placeholder="73.2 kg"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-28 h-9 rounded-xl px-3 text-sm font-mono"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#f0f4ff",
                outline: "none",
              }}
            />
            <button
              onClick={logWeight}
              disabled={saving || !newWeight}
              className="btn-accent h-9 px-4 text-xs font-medium flex items-center gap-1.5 disabled:opacity-60"
            >
              {saving
                ? <span className="w-3 h-3 border border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" />
                : <><Plus weight="bold" size={13} /> Peser</>
              }
            </button>
          </div>
        </div>

        {weightLogs.length < 2 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
            <div className="w-14 h-14 rounded-3xl flex items-center justify-center" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
              <ChartLineUp weight="duotone" size={26} style={{ color: "#34d399" }} />
            </div>
            <p className="text-sm max-w-[28ch]" style={{ color: "rgba(240,244,255,0.4)" }}>
              Enregistrez au moins 2 pesées pour voir votre graphique.
            </p>
          </div>
        ) : (
          <div className="relative h-52">
            {/* Y axis labels */}
            <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-xs font-mono pr-3" style={{ color: "rgba(240,244,255,0.3)" }}>
              <span>{maxW.toFixed(1)}</span>
              <span>{((maxW + minW) / 2).toFixed(1)}</span>
              <span>{minW.toFixed(1)}</span>
            </div>

            {/* Chart area */}
            <div className="ml-12 h-full relative">
              <svg className="w-full" style={{ height: "calc(100% - 24px)" }} viewBox={`0 0 ${Math.max(weightLogs.length - 1, 1) * 40} 100`} preserveAspectRatio="none">
                {/* Grid lines */}
                {[0, 50, 100].map((y) => (
                  <line key={y} x1="0" y1={y} x2={(weightLogs.length - 1) * 40} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" />
                ))}

                {/* Fill */}
                <polygon
                  points={[
                    ...weightLogs.map((log, i) => `${i * 40},${100 - ((log.weight_kg - minW) / range) * 100}`),
                    `${(weightLogs.length - 1) * 40},100`,
                    `0,100`,
                  ].join(" ")}
                  fill="rgba(52,211,153,0.08)"
                />

                {/* Line */}
                <polyline
                  points={weightLogs.map((log, i) => `${i * 40},${100 - ((log.weight_kg - minW) / range) * 100}`).join(" ")}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {/* Dots */}
                {weightLogs.map((log, i) => (
                  <g key={i}>
                    <circle cx={i * 40} cy={100 - ((log.weight_kg - minW) / range) * 100} r="5" fill="rgba(52,211,153,0.2)" />
                    <circle cx={i * 40} cy={100 - ((log.weight_kg - minW) / range) * 100} r="3" fill="#34d399" />
                  </g>
                ))}
              </svg>

              {/* X axis dates */}
              <div className="flex justify-between mt-2 text-xs font-mono" style={{ color: "rgba(240,244,255,0.3)" }}>
                <span>{new Date(weightLogs[0].logged_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                <span>{new Date(weightLogs[weightLogs.length - 1].logged_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
