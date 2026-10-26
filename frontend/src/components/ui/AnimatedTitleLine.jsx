import React from "react";

export default function AnimatedTitleLine({ text, delay = 0, accent = false }) {
  return (
    <span className={`hero-title-line${accent ? ' hero-accent' : ''}`} aria-hidden="true">
      {Array.from(text).map((letter, index) => (
        <span
          className={`title-letter${letter === '.' ? ' title-period' : ''}`}
          key={`${letter}-${index}`}
          style={{ '--letter-delay': `${delay + index * 24}ms` }}
        >
          {letter === ' ' ? '\u00a0' : letter}
        </span>
      ))}
    </span>
  );
}
