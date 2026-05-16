"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Sparkle, Lightning } from "@phosphor-icons/react";

const stats = [
  { value: "2 400", label: "kcal suivies / jour" },
  { value: "94%", label: "objectifs atteints" },
  { value: "12 s", label: "analyse IA par repas" },
];

export default function LandingHero() {
  return (
    <section className="relative min-h-[100dvh] flex items-center bg-[#f9fafb] overflow-hidden">
      {/* Background grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, #e4e4e7 1px, transparent 1px), linear-gradient(to bottom, #e4e4e7 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)",
        }}
      />

      {/* Emerald glow */}
      <div className="pointer-events-none absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-emerald-300/8 blur-3xl" />

      <div className="relative w-full max-w-[1400px] mx-auto px-6 lg:px-16 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* LEFT — Content */}
          <div className="flex flex-col gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 w-fit bg-white border border-zinc-200 rounded-full px-4 py-1.5 text-sm text-zinc-600 shadow-sm"
            >
              <Sparkle weight="fill" className="text-emerald-500" size={14} />
              Analyse nutritionnelle par IA
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="text-5xl md:text-7xl font-semibold tracking-tighter leading-none text-zinc-900"
            >
              Mangez mieux.
              <br />
              <span className="text-emerald-500">Bougez plus.</span>
              <br />
              Progressez.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="text-lg text-zinc-500 leading-relaxed max-w-[52ch]"
            >
              Décrivez votre repas en langage naturel. L&apos;IA calcule vos calories
              et macros en secondes. Ajoutez vos séances, suivez votre progression.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <Link
                href="/auth/signup"
                className="inline-flex items-center justify-center gap-2 bg-zinc-900 text-white rounded-xl px-6 py-3.5 text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all"
              >
                Commencer gratuitement
                <ArrowRight weight="bold" size={16} />
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center gap-2 bg-white text-zinc-700 border border-zinc-200 rounded-xl px-6 py-3.5 text-sm font-medium hover:bg-zinc-50 active:scale-[0.98] transition-all"
              >
                Se connecter
              </Link>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex gap-8 pt-4 border-t border-zinc-200"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-0.5">
                  <span className="text-2xl font-semibold tracking-tight text-zinc-900 font-mono">
                    {stat.value}
                  </span>
                  <span className="text-xs text-zinc-500">{stat.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT — Dashboard preview card */}
          <motion.div
            initial={{ opacity: 0, x: 40, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 0.7, delay: 0.2, type: "spring", stiffness: 80 }}
            className="hidden lg:flex justify-end"
          >
            <HeroMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="w-[420px] bg-white rounded-3xl border border-zinc-200 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] p-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-400 font-medium">Aujourd&apos;hui</p>
          <p className="text-xl font-semibold text-zinc-900 tracking-tight">Vendredi 16 mai</p>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 rounded-full px-3 py-1.5 text-xs font-medium">
          <Lightning weight="fill" size={12} />
          Objectif atteint
        </div>
      </div>

      {/* Calorie ring */}
      <div className="flex items-center gap-6">
        <CalorieRingMini consumed={1847} goal={2200} />
        <div className="flex flex-col gap-2 flex-1">
          <MacroBar label="Protéines" value={142} max={180} color="#3b82f6" />
          <MacroBar label="Glucides" value={198} max={240} color="#f59e0b" />
          <MacroBar label="Lipides" value={61} max={73} color="#f97316" />
        </div>
      </div>

      {/* Meals */}
      <div className="flex flex-col gap-2">
        {[
          { name: "Petit-déjeuner", kcal: 487, time: "08:14" },
          { name: "Déjeuner", kcal: 762, time: "12:41" },
          { name: "Collation", kcal: 198, time: "16:03" },
        ].map((meal) => (
          <div key={meal.name} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-sm font-medium text-zinc-700">{meal.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 font-mono">{meal.time}</span>
              <span className="text-sm font-semibold text-zinc-900 font-mono">{meal.kcal} kcal</span>
            </div>
          </div>
        ))}
      </div>

      {/* Sport tag */}
      <div className="flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3 border border-zinc-100">
        <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
          <Lightning weight="fill" className="text-emerald-600" size={16} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-zinc-800">Musculation — Dos / Biceps</span>
          <span className="text-xs text-zinc-400">60 min · −347 kcal estimées</span>
        </div>
      </div>
    </div>
  );
}

function CalorieRingMini({ consumed, goal }: { consumed: number; goal: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(consumed / goal, 1);
  const dash = circ * pct;

  return (
    <div className="relative w-28 h-28 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f4f4f5" strokeWidth="10" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke="#10b981" strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-zinc-900 font-mono leading-none">{consumed}</span>
        <span className="text-[10px] text-zinc-400">/ {goal} kcal</span>
      </div>
    </div>
  );
}

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-500">{label}</span>
        <span className="font-mono font-medium text-zinc-700">{value}g</span>
      </div>
      <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${(value / max) * 100}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
