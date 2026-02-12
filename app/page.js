"use client";

import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");

  return (
    <div className="container">
      <h1>RST App</h1>
      <input
        type="text"
        placeholder="Type a message…"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        autoFocus
      />
      {message && <p className="output">{message}</p>}
    </div>
  );
}
