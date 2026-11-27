import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import StepSkillsInterests from "@/components/onboarding/StepSkillsInterests";
import StepAvailability from "@/components/onboarding/StepAvailability";
import StepProfileStrength from "@/components/onboarding/StepProfileStrength";

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const handleSkillsNext = async (data: { skills: any[]; interests: string[] }) => {
    try {
      await api.post("/onboarding/skills", data);
      setCurrentStep(2);
    } catch (err: any) {
      console.error("Onboarding skills error:", err);
      // Still advance locally so user isn't stuck
      setCurrentStep(2);
    }
  };

  const handleAvailabilityNext = async (data: { hoursPerWeek: number; preferredRole: string; preferredRoleText?: string }) => {
    try {
      await api.post("/onboarding/availability", data);
      setCurrentStep(3);
    } catch (err: any) {
      console.error("Onboarding availability error:", err);
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleFinish = async (data: {
    name: string;
    course: string;
    year: string;
    projects: { name: string; link: string }[];
    certifications: { name: string; verificationLink: string }[];
    linkedinUrl: string;
    githubUrl: string;
  }) => {
    try {
      await api.post("/onboarding/profile", data);
      updateUser({
        onboardingCompleted: true,
        ...(data.name?.trim() ? { name: data.name.trim() } : {}),
      });
    } catch (err: any) {
      console.error("Onboarding profile error:", err);
    }
    // Navigate to dashboard after completing onboarding
    navigate("/dashboard");
  };

  return (
    <>
      {currentStep === 1 && <StepSkillsInterests onNext={handleSkillsNext} />}
      {currentStep === 2 && (
        <StepAvailability onNext={handleAvailabilityNext} onBack={handleBack} />
      )}
      {currentStep === 3 && (
        <StepProfileStrength onFinish={handleFinish} onBack={handleBack} />
      )}
    </>
  );
};

export default Onboarding;
