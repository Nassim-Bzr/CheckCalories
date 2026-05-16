"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { House, ForkKnife, Barbell, ChartLineUp, Gear, Leaf, SignOut } from "@phosphor-icons/react";

const NAV = [
  { href: "/dashboard", label: "Accueil", icon: House },
  { href: "/dashboard/meals", label: "Repas", icon: ForkKnife },
  { href: "/dashboard/workouts", label: "Séances", icon: Barbell },
  { href: "/dashboard/history", label: "Historique", icon: ChartLineUp },
  { href: "/dashboard/settings", label: "Profil", icon: Gear },
];

export default function AppNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <>
      {/* Desktop nav */}
      <header
        className="hidden md:flex h-16 items-center px-6 lg:px-16 sticky top-0 z-40"
        style={{
          background: "rgba(10, 15, 30, 0.7)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        <div className="flex items-center gap-8 w-full max-w-[1400px] mx-auto">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5 flex-shrink-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 16px rgba(52,211,153,0.4)" }}
            >
              <Leaf weight="fill" className="text-white" size={15} />
            </div>
            <span className="text-sm font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>
              CoachCalories
            </span>
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-1 flex-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} className="relative px-3.5 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
                  style={{ color: active ? "#34d399" : "rgba(240,244,255,0.5)" }}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl"
                      style={{ background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.2)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon weight={active ? "fill" : "regular"} size={16} />
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden lg:block">
              <p className="text-sm font-medium" style={{ color: "#f0f4ff" }}>{profile.first_name}</p>
              <p className="text-xs font-mono" style={{ color: "rgba(52,211,153,0.8)" }}>{profile.tdee} kcal/j</p>
            </div>
            <button
              onClick={signOut}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
              style={{ color: "rgba(240,244,255,0.4)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#f87171")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(240,244,255,0.4)")}
            >
              <SignOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 py-2"
        style={{
          background: "rgba(10,15,30,0.85)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all"
              style={{ color: active ? "#34d399" : "rgba(240,244,255,0.4)" }}
            >
              {active && (
                <motion.div
                  layoutId="mobile-nav-pill"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "rgba(52,211,153,0.12)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon weight={active ? "fill" : "regular"} size={20} className="relative" />
              <span className="text-[10px] font-medium relative">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
