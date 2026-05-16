"use client";

import { motion } from "framer-motion";
import { memo } from "react";

const blobs = [
  {
    color: "radial-gradient(circle, rgba(52,211,153,0.28) 0%, transparent 70%)",
    size: 700,
    initial: { x: -100, y: -150 },
    animate: { x: [-100, 60, -80, -100], y: [-150, -60, -200, -150] },
    duration: 18,
  },
  {
    color: "radial-gradient(circle, rgba(99,102,241,0.22) 0%, transparent 70%)",
    size: 600,
    initial: { x: 400, y: 300 },
    animate: { x: [400, 280, 460, 400], y: [300, 180, 350, 300] },
    duration: 22,
  },
  {
    color: "radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)",
    size: 500,
    initial: { x: 200, y: 500 },
    animate: { x: [200, 320, 140, 200], y: [500, 380, 520, 500] },
    duration: 26,
  },
  {
    color: "radial-gradient(circle, rgba(251,191,36,0.12) 0%, transparent 70%)",
    size: 400,
    initial: { x: 600, y: 100 },
    animate: { x: [600, 500, 660, 600], y: [100, 220, 80, 100] },
    duration: 20,
  },
];

const AnimatedBackground = memo(function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Deep background */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #0a0f1e 0%, #0d1525 40%, #091018 100%)",
        }}
      />

      {/* Animated blobs */}
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: blob.size,
            height: blob.size,
            background: blob.color,
            filter: "blur(80px)",
            left: 0,
            top: 0,
            x: blob.initial.x,
            y: blob.initial.y,
          }}
          animate={{
            x: blob.animate.x,
            y: blob.animate.y,
          }}
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: "easeInOut",
            repeatType: "loop",
          }}
        />
      ))}

      {/* Noise grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
    </div>
  );
});

export default AnimatedBackground;
