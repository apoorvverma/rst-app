"use client";

import { useRouter } from "next/navigation";
import { useLocalStorage } from "../hooks/useLocalStorage";

const STATUS_LABELS = {
  not_started: "Not Started",
  in_progress: "In Progress",
  completed: "Completed",
};

export default function PlanOverview() {
  const router = useRouter();
  const [userProfile, , , profileLoaded] = useLocalStorage("userProfile", null);
  const [learningPlan, , , planLoaded] = useLocalStorage("learningPlan", null);
  const [lessonProgress] = useLocalStorage("lessonProgress", {});

  const isLoaded = profileLoaded && planLoaded;

  if (!isLoaded) return null;

  if (!learningPlan || !userProfile) {
    return (
      <div className="plan-empty">
        <h2>No learning plan found</h2>
        <p>Create a new learning plan to get started.</p>
        <button
          className="btn btn-primary"
          onClick={() => router.push("/")}
        >
          Create Plan
        </button>
      </div>
    );
  }

  const getStatus = (lessonId) => {
    return lessonProgress[lessonId] || "not_started";
  };

  const handleStartOver = () => {
    window.localStorage.removeItem("userProfile");
    window.localStorage.removeItem("learningPlan");
    window.localStorage.removeItem("lessonProgress");
    // Remove chat histories
    learningPlan.forEach((lesson) => {
      window.localStorage.removeItem(`chatHistory_${lesson.id}`);
    });
    router.push("/");
  };

  return (
    <div className="plan-overview">
      <div className="plan-header">
        <h1>
          Hi, {userProfile.name}!
        </h1>
        <p className="plan-subtitle">
          Here&apos;s your plan to learn <strong>{userProfile.topic}</strong>
          <span className="plan-level">{userProfile.level}</span>
        </p>
      </div>

      <div className="lesson-cards">
        {learningPlan.map((lesson) => {
          const status = getStatus(lesson.id);
          return (
            <div
              key={lesson.id}
              className={`lesson-card ${status}`}
              onClick={() => router.push(`/lesson/${lesson.id}`)}
            >
              <div className="lesson-card-header">
                <span className="lesson-number">Lesson {lesson.id}</span>
                <span className={`status-badge ${status}`}>
                  {STATUS_LABELS[status]}
                </span>
              </div>
              <h3 className="lesson-title">{lesson.title}</h3>
              <p className="lesson-description">{lesson.description}</p>
              <div className="lesson-objectives">
                {lesson.objectives.map((obj, i) => (
                  <div key={i} className="objective">
                    <span className="objective-bullet">&#x2022;</span>
                    {obj}
                  </div>
                ))}
              </div>
              <div className="lesson-card-footer">
                <span className="start-lesson">
                  {status === "completed"
                    ? "Review Lesson"
                    : status === "in_progress"
                      ? "Continue Lesson"
                      : "Start Lesson"}
                  &nbsp;&rarr;
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn btn-secondary start-over-btn" onClick={handleStartOver}>
        Start Over with New Topic
      </button>
    </div>
  );
}
