import React from "react";
import Arrow from "../components/ui/Arrow";
import ContactForm from "../components/ContactForm";

export default function ContactPage() {
  return (
<section aria-label="Contact" className="contact-section section-shell">
  <p className="eyebrow">03 / WHAT’S NEXT?</p>
  <div className="contact-layout">
    <div className="contact-copy">
      <h1 className="page-title">
        Have an idea?
        <br />
        <span>Let’s build it.</span>
      </h1>
      <p>
        A web application, a mobile experience, or a challenge worth
        solving. I’d love to hear what you have in mind.
      </p>
      <a className="email-link" href="mailto:yosephkiros@outlook.com">
        yosephkiros@outlook.com <Arrow diagonal />
      </a>
      <div className="social-links">
        <a
          href="https://github.com/Joseyk"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub ↗
        </a>
        <a
          href="https://linkedin.com/in/yoseph-kiros-6102b52a0"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn ↗
        </a>
        <a
          href="https://t.me/JoseyK1"
          target="_blank"
          rel="noopener noreferrer"
        >
          Telegram ↗
        </a>
      </div>
    </div>
    <ContactForm />
  </div>
</section>
  );
}
