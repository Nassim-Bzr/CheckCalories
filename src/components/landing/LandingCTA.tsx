"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "@phosphor-icons/react";

export default function LandingCTA() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-32 bg-[#f9fafb] border-t border-zinc-100">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="bg-zinc-900 rounded-3xl px-12 py-20 flex flex-col lg:flex-row items-center justify-between gap-10"
        >
          <div className="flex flex-col gap-4 text-center lg:text-left">
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tighter text-white leading-tight">
              Prêt à reprendre
              <br />
              le contrôle ?
            </h2>
            <p className="text-zinc-400 text-lg max-w-[44ch]">
              Créez votre compte en 30 secondes. Renseignez votre profil, et commencez à suivre dès aujourd&apos;hui.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <Link
              href="/auth/signup"
              className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-7 py-4 text-sm font-semibold active:scale-[0.98] transition-all"
            >
              Créer un compte
              <ArrowRight weight="bold" size={16} />
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl px-7 py-4 text-sm font-semibold active:scale-[0.98] transition-all"
            >
              Se connecter
            </Link>
          </div>
        </motion.div>

        <p className="text-center text-xs text-zinc-400 mt-8">
          CoachCalories · Suivi nutritionnel et sportif intelligent
        </p>
      </div>
    </section>
  );
}
