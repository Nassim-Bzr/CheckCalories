import LandingHero from "@/components/landing/LandingHero";
import LandingFeatures from "@/components/landing/LandingFeatures";
import LandingCTA from "@/components/landing/LandingCTA";

export default function LandingPage() {
  return (
    <main className="relative overflow-hidden">
      <LandingHero />
      <LandingFeatures />
      <LandingCTA />
    </main>
  );
}
