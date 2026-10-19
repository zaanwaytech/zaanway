import OnboardingForm from "@/components/onboarding/OnboardingForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Onboarding - Fixvil",
  description: "Set up your Fixvil account and connect WhatsApp for Clinic or Turf automation.",
};

export default function OnboardingPage() {
  return <OnboardingForm />;
}
