"use client";

import { motion } from "framer-motion";

interface Props {
  label: string;
  value: number;
  max: number;
  color: string;
  unit?: string;
}

export default function MacroBar({ label, value, max, color, unit = "g" }: Props) {
  const pct = Math.min((value / max) * 100, 100);
  const over = value > max;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium" style={{ color: "rgba(240,244,255,0.55)" }}>{label}</span>
        <span className="text-xs font-mono font-semibold" style={{ color }}>
          {value}{unit}
          <span className="font-normal ml-1" style={{ color: "rgba(240,244,255,0.3)" }}>/ {max}{unit}</span>
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{
            background: over
              ? `linear-gradient(90deg, ${color}, #fbbf24)`
              : color,
            boxShadow: `0 0 8px ${color}60`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1], delay: 0.2 }}
        />
      </div>
    </div>
  );
}
