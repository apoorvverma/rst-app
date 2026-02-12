"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocalStorage } from "../hooks/useLocalStorage";

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function OnboardingForm() {
  const router = useRouter();
  const [, setUserProfile] = useLocalStorage("userProfile", null);
  const [, setLearningPlan] = useLocalStorage("learningPlan", null);
  const [, setLessonProgress] = useLocalStorage("lessonProgress", {});

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNext = () => {
    if (step === 0 && name.trim()) setStep(1);
    else if (step === 1 && topic.trim()) setStep(2);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && step < 2) {
      handleNext();
    }
  };

  const handleSubmit = async () => {
    if (!level) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          topic: topic.trim(),
          level,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate plan");
      }

      const plan = await res.json();

      setUserProfile({ name: name.trim(), topic: topic.trim(), level });
      setLearningPlan(plan);
      setLessonProgress({});

      router.push("/plan");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding">
      <div className="onboarding-header">
        <h1>Create Your Learning Plan</h1>
        <div className="step-indicator">
          {[0, 1, 2].map((s) => (
            <span
              key={s}
              className={`step-dot ${s === step ? "active" : ""} ${s < step ? "completed" : ""}`}
            />
          ))}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="form-step">
        {step === 0 && (
          <>
            <label className="form-label" htmlFor="name">
              What is your name?
            </label>
            <input
              id="name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            <button
              className="btn btn-primary"
              onClick={handleNext}
              disabled={!name.trim()}
            >
              Next
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <label className="form-label" htmlFor="topic">
              What topic would you like to learn?
            </label>
            <input
              id="topic"
              type="text"
              placeholder="e.g. JavaScript, Machine Learning, Guitar..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            <div className="btn-group">
              <button className="btn btn-secondary" onClick={handleBack}>
                Back
              </button>
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={!topic.trim()}
              >
                Next
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <label className="form-label">
              What is your current skill level in{" "}
              <strong>{topic}</strong>?
            </label>
            <div className="level-options">
              {SKILL_LEVELS.map((l) => (
                <button
                  key={l}
                  className={`level-btn ${level === l ? "selected" : ""}`}
                  onClick={() => setLevel(l)}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="btn-group">
              <button
                className="btn btn-secondary"
                onClick={handleBack}
                disabled={loading}
              >
                Back
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={!level || loading}
              >
                {loading ? "Generating Plan..." : "Generate My Plan"}
              </button>
            </div>
          </>
        )}
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <p>Creating your personalized learning plan...</p>
        </div>
      )}
    </div>
  );
}
