"use client";

import { useState, useRef, useEffect } from "react";

export default function ChatWindow({
  lessonContext,
  userProfile,
  chatHistory,
  onUpdateHistory,
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(chatHistory || []);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasInitialized = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-start the lesson if there's no chat history
  useEffect(() => {
    if (!hasInitialized.current && messages.length === 0 && lessonContext) {
      hasInitialized.current = true;
      sendMessage(
        `Hi! I'm ready to start Lesson ${lessonContext.id}: "${lessonContext.title}". Please begin teaching me.`,
        true
      );
    }
  }, [lessonContext]);

  const sendMessage = async (text, isAutoStart = false) => {
    if (!text.trim() || isStreaming) return;

    setError("");
    const userMessage = { role: "user", content: text.trim() };
    const updatedMessages = [...messages, userMessage];

    if (!isAutoStart) {
      setMessages(updatedMessages);
      setInput("");
    } else {
      setMessages(updatedMessages);
    }

    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          lessonContext,
          userProfile,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get response");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      // Add empty assistant message that we'll update
      const withAssistant = [
        ...updatedMessages,
        { role: "assistant", content: "" },
      ];
      setMessages(withAssistant);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        assistantText += chunk;

        setMessages([
          ...updatedMessages,
          { role: "assistant", content: assistantText },
        ]);
      }

      const finalMessages = [
        ...updatedMessages,
        { role: "assistant", content: assistantText },
      ];
      setMessages(finalMessages);
      onUpdateHistory(finalMessages);
    } catch (err) {
      setError(err.message || "Something went wrong");
      // Remove the failed user message if it was auto-start
      if (isAutoStart) {
        setMessages([]);
      }
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role}`}>
            <div className="chat-bubble-header">
              {msg.role === "user" ? userProfile.name : "Tutor"}
            </div>
            <div className="chat-bubble-content">
              {msg.role === "user" && i === 0 ? null : msg.content}
              {msg.role === "user" && i === 0 && (
                <em className="auto-start-msg">Lesson started</em>
              )}
              {msg.role === "assistant" && msg.content === "" && isStreaming && (
                <span className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {error && <div className="chat-error">{error}</div>}

      <form className="chat-input-form" onSubmit={handleSubmit}>
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isStreaming}
        />
        <button
          type="submit"
          className="btn btn-primary chat-send-btn"
          disabled={!input.trim() || isStreaming}
        >
          Send
        </button>
      </form>
    </div>
  );
}
