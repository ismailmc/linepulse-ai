import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ThreeEnginesSection } from "@/components/landing/ThreeEnginesSection";
import { RoiLedgerSection } from "@/components/landing/RoiLedgerSection";
import { CaseStudySection } from "@/components/landing/CaseStudySection";
import { PricingAndCtaSection } from "@/components/landing/PricingAndCtaSection";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-obsidian overflow-x-hidden overflow-y-auto">
      <Navbar />
      <main className="flex-1 w-full">
        <HeroSection />
        <ThreeEnginesSection />
        <RoiLedgerSection />
        <CaseStudySection />
        <PricingAndCtaSection />
      </main>
      <Footer />
    </div>
  );
}
