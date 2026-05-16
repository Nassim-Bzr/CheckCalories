"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Brain, Barbell, ChartLineUp, Target } from "@phosphor-icons/react";

const features = [
  {
    icon: Brain,
    title: "IA nutritionnelle",
    description:
      "Décrivez votre repas en texte libre. L'IA extrait automatiquement calories, protéines, glucides et lipides pour chaque aliment.",
    accent: "bg-violet-50 text-violet-600",
  },
  {
    icon: Barbell,
    title: "Suivi des séances",
    description:
      "Musculation, natation, course, tennis, vélo, paddle. Renseignez la durée et les muscles travaillés — les calories brûlées sont estimées automatiquement.",
    accent: "bg-blue-50 text-blue-600",
  },
  {
    icon: Target,
    title: "Objectif personnalisé",
    description:
      "Perdre du poids, maintenir ou prendre de la masse. Votre TDEE est calculé selon votre profil et mis à jour à chaque séance.",
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: ChartLineUp,
    title: "Progression sur 90 jours",
    description:
      "Visualisez l'évolution de votre poids, de vos apports caloriques hebdomadaires et de votre streak de jours complétés.",
    accent: "bg-amber-50 text-amber-600",
  },
];

export default function LandingFeatures() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-32 bg-white border-t border-zinc-100">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-16">
        {/* Header — left aligned, asymmetric */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55 }}
          >
            <p className="text-xs font-semibold tracking-widest text-emerald-600 uppercase mb-4">
              Fonctionnalités
            </p>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tighter leading-tight text-zinc-900">
              Tout ce qu&apos;il faut
              <br />
              pour progresser.
            </h2>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="text-lg text-zinc-500 leading-relaxed self-end max-w-[52ch]"
          >
            Un outil complet qui connecte nutrition, sport et IA pour vous donner
            une vision claire de votre santé au quotidien.
          </motion.p>
        </div>

        {/* Features grid — asymmetric 2+2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-100 rounded-3xl overflow-hidden border border-zinc-100">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                className="bg-white p-10 flex flex-col gap-5 hover:bg-zinc-50/50 transition-colors"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feature.accent}`}>
                  <Icon weight="duotone" size={20} />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-semibold text-zinc-900 tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-500 leading-relaxed max-w-[48ch]">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
