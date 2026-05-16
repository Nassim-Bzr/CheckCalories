"use client";

import { motion, useSpring, useTransform, useMotionValue, animate } from "framer-motion";
import { useEffect } from "react";

interface Props {
  consumed: number;
  goal: number;
  burned?: number;
}

export default function CalorieRing({ consumed, goal, burned = 0 }: Props) {
  const r = 68;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(consumed / goal, 1);
  const over = consumed > goal;
  const remaining = Math.max(goal - consumed, 0);

  // Animated counter for the center number
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(motionVal, consumed, { duration: 1.2, ease: "easeOut" });
    return controls.stop;
  }, [consumed, motionVal]);

  const strokeColor = over ? "#fbbf24" : "#34d399";
  const glowColor = over ? "rgba(251,191,36,0.5)" : "rgba(52,211,153,0.5)";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Ring */}
      <div className="relative w-52 h-52">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          {/* Glow filter */}
          <defs>
            <filter id="ring-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track */}
          <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="12" />

          {/* Progress */}
          <motion.circle
            cx="80" cy="80" r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - circ * pct }}
            transition={{ duration: 1.4, ease: [0.34, 1.56, 0.64, 1] }}
            filter="url(#ring-glow)"
            style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="text-4xl font-bold font-mono leading-none" style={{ color: strokeColor, textShadow: `0 0 20px ${glowColor}` }}>
            {rounded}
          </motion.span>
          <span className="text-xs mt-1.5 font-medium" style={{ color: "rgba(240,244,255,0.4)" }}>/ {goal} kcal</span>
          {over && (
            <span className="text-[10px] font-semibold mt-1 px-2 py-0.5 rounded-full" style={{ background: "rgba(251,191,36,0.15)", color: "#fbbf24" }}>
              Dépassé
            </span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="w-full grid grid-cols-3 gap-3">
        {[
          { label: "Consommé", value: consumed, color: "#34d399" },
          { label: "Brûlé", value: burned, color: "#60a5fa" },
          { label: remaining === 0 && over ? "Dépassé" : "Restant", value: remaining, color: over ? "#fbbf24" : "#a3e635" },
        ].map((s) => (
          <div key={s.label} className="flex flex-col items-center rounded-2xl py-3"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="text-lg font-bold font-mono" style={{ color: s.color }}>{s.value}</span>
            <span className="text-[10px] font-medium mt-0.5" style={{ color: "rgba(240,244,255,0.35)" }}>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
