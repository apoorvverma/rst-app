"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback } from "react";
import ChatWindow from "../../components/ChatWindow";
import { useLocalStorage } from "../../hooks/useLocalStorage";

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = parseInt(params.id, 10);

  const [userProfile, , , profileLoaded] = useLocalStorage("userProfile", null);
  const [learningPlan, , , planLoaded] = useLocalStorage("learningPlan", null);
  const [lessonProgress, setLessonProgress] = useLocalStorage("lessonProgress", {});
  const [chatHistory, setChatHistory] = useLocalStorage(
    `chatHistory_${lessonId}`,
    []
  );

  const isLoaded = profileLoaded && planLoaded;

  const lesson = learningPlan?.find((l) => l.id === lessonId);

  const handleUpdateHistory = useCallback(
    (messages) => {
      setChatHistory(messages);
      // Mark lesson as in_progress if not already completed
      if (lessonProgress[lessonId] !== "completed") {
        setLessonProgress((prev) => ({
          ...prev,
          [lessonId]: "in_progress",
        }));
      }
    },
    [lessonId, lessonProgress, setChatHistory, setLessonProgress]
  );

  const handleCompleteLesson = () => {
    setLessonProgress((prev) => ({
      ...prev,
      [lessonId]: "completed",
    }));
    router.push("/plan");
  };

  if (!isLoaded) return null;

  if (!userProfile || !learningPlan) {
    return (
      <div className="container">
        <div className="plan-empty">
          <h2>No learning plan found</h2>
          <p>Create a new learning plan to get started.</p>
          <button className="btn btn-primary" onClick={() => router.push("/")}>
            Create Plan
          </button>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="container">
        <div className="plan-empty">
          <h2>Lesson not found</h2>
          <button className="btn btn-primary" onClick={() => router.push("/plan")}>
            Back to Plan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson-page">
      <div className="lesson-header">
        <button className="btn btn-back" onClick={() => router.push("/plan")}>
          &larr; Back to Plan
        </button>
        <div className="lesson-header-info">
          <span className="lesson-number-badge">Lesson {lesson.id}</span>
          <h2>{lesson.title}</h2>
        </div>
        <button
          className="btn btn-complete"
          onClick={handleCompleteLesson}
        >
          Complete Lesson &#x2713;
        </button>
      </div>

      <ChatWindow
        lessonContext={lesson}
        userProfile={userProfile}
        chatHistory={chatHistory}
        onUpdateHistory={handleUpdateHistory}
      />
    </div>
  );
}
