"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import OnboardingForm from "./components/OnboardingForm";
import { useLocalStorage } from "./hooks/useLocalStorage";

export default function Home() {
  const router = useRouter();
  const [learningPlan, , , isLoaded] = useLocalStorage("learningPlan", null);

  useEffect(() => {
    if (isLoaded && learningPlan) {
      router.push("/plan");
    }
  }, [isLoaded, learningPlan, router]);

  if (!isLoaded) return null;
  if (learningPlan) return null;

  return (
    <div className="container">
      <OnboardingForm />
    </div>
  );
}
