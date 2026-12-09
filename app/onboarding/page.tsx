import { redirect } from "next/navigation";
import OnboardingForm from "@/components/onboarding/OnboardingForm";
import { Metadata } from "next";
import { resolveAuthenticatedUserDestination } from "@/lib/auth-destination";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Onboarding - Fixvil",
  description: "Set up your Fixvil account and connect WhatsApp for Clinic or Turf automation.",
};

export default async function OnboardingPage() {
  const destination = await resolveAuthenticatedUserDestination();
  if (destination === "/dashboard") {
    redirect("/dashboard");
  }
  return <OnboardingForm />;
}
