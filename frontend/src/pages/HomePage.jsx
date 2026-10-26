import React from "react";
import { Link } from "react-router-dom";
import Arrow from "../components/ui/Arrow";
import AnimatedTitleLine from "../components/ui/AnimatedTitleLine";

export default function HomePage() {
  return <>
<section aria-label="Home" className="hero section-shell">
  <div className="hero-atmosphere" aria-hidden="true">
    <span className="ambient-orb orb-large" />
    <span className="ambient-orb orb-small" />
    <span className="ambient-cross">+</span>
    <span className="ambient-dots" />
  </div>
  <div className="hero-copy">
    <p className="eyebrow">
      <span className="status-dot" /> HELLO, I’M YOSEPH KIROS
    </p>
    <h1 aria-label="Full-stack developer. Built for people.">
      <AnimatedTitleLine text="FULL-STACK" delay={80} />
      <AnimatedTitleLine text="DEVELOPER." delay={220} />
      <AnimatedTitleLine text="Built for people." delay={420} accent />
    </h1>
    <p className="hero-description">
      I’m Yoseph, a full-stack web & mobile app developer. I turn
      complex challenges into intuitive digital experiences — from the
      first interaction to the logic behind it.
    </p>
    <div className="hero-actions">
      <Link to="/projects" className="button button-primary">
        Explore my work <Arrow />
      </Link>
      <a href="/Yoseph_Kiros_CV.pdf" className="text-link" download>
        Download CV <span aria-hidden="true">↙</span>
      </a>
    </div>
  </div>
  <div className="hero-bottom">
    <span>FULL-STACK THINKING. END-TO-END CRAFT.</span>
    <Link to="/projects">
      VIEW SELECTED WORK <span aria-hidden="true">→</span>
    </Link>
  </div>
</section>

<div className="stack-strip" aria-label="Technology stack">
  <span>MY EVERYDAY TOOLKIT</span>
  <div>
    React <i>✳</i> TypeScript <i>✳</i> Node.js <i>✳</i> React Native <i>✳</i> PostgreSQL{" "}
    <i>✳</i> Figma
  </div>
</div>
  </>;
}
