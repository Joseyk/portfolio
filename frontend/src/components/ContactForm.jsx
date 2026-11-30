import React, { useEffect, useRef, useState } from "react";
import Arrow from "./ui/Arrow";
import { createSubmissionId } from "../utils/createSubmissionId";

export default function ContactForm() {
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [slowStart, setSlowStart] = useState(false);
  const pending = useRef(false);
  const submission = useRef(null);
  useEffect(() => {
    if (status !== "sending") return;
    const timer = window.setTimeout(() => setSlowStart(true), 10000);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function handleSubmit(event) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    for (const key of ["name", "email", "message"]) data[key] = data[key].trim();
    if (!data.name || !data.message) {
      setFeedback("Please enter your name and a message, not just spaces.");
      setStatus("error");
      return;
    }
    const content = JSON.stringify(data);
    pending.current = true;
    setSlowStart(false);
    setFeedback("");
    setStatus("sending");
    try {
      if (submission.current?.content !== content || Date.now() - submission.current.created > 23 * 60 * 60 * 1000) {
        submission.current = { content, key: createSubmissionId(), created: Date.now() };
      }
      const response = await fetch(
        import.meta.env.VITE_CONTACT_ENDPOINT ||
          "https://portfolio-l3yc.onrender.com/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "Idempotency-Key": submission.current.key },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(120000),
        },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        const messages = {
          INVALID_INPUT: "Please check your name, email, and message, then try again.",
          EMAIL_NOT_CONFIGURED: "The contact service is not ready yet. Please email yosephkiros@outlook.com directly.",
          RATE_LIMITED: "Too many messages. Please wait 15 minutes or email me directly.",
          DELIVERY_FAILED: "The email service could not accept your message. Please retry or email me directly.",
          DELIVERY_UNCONFIRMED: "Delivery could not be confirmed. Retry the same message or email me directly.",
        };
        setFeedback(messages[result?.code] || "Your message could not be sent. Please try again or email yosephkiros@outlook.com directly.");
        setStatus("error");
        return;
      }
      form.reset();
      submission.current = null;
      setStatus("success");
    } catch {
      setFeedback("We could not confirm delivery. Your draft is still here—retry the same message or email yosephkiros@outlook.com directly.");
      setStatus("error");
    } finally {
      pending.current = false;
      setSlowStart(false);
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
            readOnly={status === "sending"}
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
            readOnly={status === "sending"}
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
          readOnly={status === "sending"}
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
          ? "Thanks for reaching out. Your message has been accepted for delivery!"
          : status === "error"
            ? feedback
            : status === "sending" && slowStart
              ? "The contact service may be waking up. Please keep this page open while your message sends."
              : ""}
      </p>
    </form>
  );
}
