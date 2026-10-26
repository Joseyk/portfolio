import React, { useState } from "react";
import Arrow from "./ui/Arrow";

export default function ContactForm() {
  const [status, setStatus] = useState("idle");
  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const response = await fetch(
        import.meta.env.VITE_CONTACT_ENDPOINT ||
          "https://portfolio-l3yc.onrender.com/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(45000),
        },
      );
      if (!response.ok) throw new Error("Message not accepted");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }
  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      aria-busy={status === "sending"}
    >
      <div className="form-row">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            required
            maxLength={120}
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            maxLength={254}
          />
        </label>
      </div>
      <label>
        What are you working on?
        <textarea
          name="message"
          placeholder="Tell me a little about your project…"
          required
          rows={4}
          maxLength={5000}
        />
      </label>
      <div className="form-bottom">
        <span>Good things start with a conversation.</span>
        <button
          className="button button-primary"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending…" : "Send message"}
          <Arrow />
        </button>
      </div>
      <p className={`form-status ${status}`} role="status" aria-live="polite">
        {status === "success"
          ? "Thanks for reaching out. Your message has been sent!"
          : status === "error"
            ? "Your message could not be sent. Please try again or email me directly at yosephkiros@outlook.com."
            : ""}
      </p>
    </form>
  );
}
