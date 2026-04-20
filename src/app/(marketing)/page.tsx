import type { Metadata } from "next";

import { HeroSection } from "@/components/marketing/hero-section";
import { SocialProofSection, ProblemSection } from "@/components/marketing/problem-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { TestimonialSection, CtaSection } from "@/components/marketing/cta-section";

export const metadata: Metadata = {
  title: "Virtual Guest — Premium Private Event Streaming",
  description:
    "Every loved one deserves a front-row seat. Cinematic, invitation-only live streaming for weddings, baptisms, birthdays, and life's most meaningful celebrations.",
};

export default function LandingPage() {
  return (
    <main>
      <HeroSection />
      <SocialProofSection />
      <ProblemSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialSection />
      <CtaSection />
    </main>
  );
}
