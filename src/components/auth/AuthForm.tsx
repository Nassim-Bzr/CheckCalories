"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeSlash, ArrowRight, Leaf } from "@phosphor-icons/react";
import AnimatedBackground from "@/components/ui/AnimatedBackground";

interface Props { mode: "login" | "signup" }

export default function AuthForm({ mode }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLogin = mode === "login";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError(null);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard"); router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        router.push("/onboarding"); router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4">
      <AnimatedBackground />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 20px rgba(52,211,153,0.4)" }}>
            <Leaf weight="fill" className="text-white" size={17} />
          </div>
          <span className="text-lg font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>CoachCalories</span>
        </Link>

        <div className="glass-strong rounded-3xl p-8 flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "#f0f4ff" }}>
              {isLogin ? "Bon retour" : "Créer un compte"}
            </h1>
            <p className="text-sm mt-1" style={{ color: "rgba(240,244,255,0.45)" }}>
              {isLogin ? "Connectez-vous pour continuer votre suivi." : "Rejoignez CoachCalories et commencez à progresser."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Email</label>
              <input id="email" type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" className="input-glass" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium" style={{ color: "rgba(240,244,255,0.7)" }}>Mot de passe</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete={isLogin ? "current-password" : "new-password"}
                  required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="8 caractères minimum" className="input-glass pr-11" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "rgba(240,244,255,0.35)" }}
                >
                  {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="text-sm rounded-xl px-4 py-3"
                style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", color: "#f87171" }}
              >{error}</motion.p>
            )}

            <button type="submit" disabled={loading} className="btn-accent h-11 w-full flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
              {loading
                ? <span className="w-4 h-4 border-2 border-emerald-900/40 border-t-emerald-900 rounded-full animate-spin" />
                : <>{isLogin ? "Se connecter" : "Créer mon compte"} <ArrowRight weight="bold" size={15} /></>
              }
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: "rgba(240,244,255,0.4)" }}>
          {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}{" "}
          <Link href={isLogin ? "/auth/signup" : "/auth/login"} className="font-medium transition-colors" style={{ color: "#34d399" }}>
            {isLogin ? "Créer un compte" : "Se connecter"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
