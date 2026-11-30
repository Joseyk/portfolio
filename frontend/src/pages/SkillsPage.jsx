import React from "react";
import Arrow from "../components/ui/Arrow";

const skillGroups = [
  {
    number: "01",
    title: "Interfaces that feel right.",
    description:
      "Responsive web interfaces and mobile experiences, with attention to the details people interact with every day.",
    skills: ["React", "React Native", "JavaScript", "HTML & CSS"],
  },
  {
    number: "02",
    title: "Built beyond the surface.",
    description:
      "Backend logic, APIs, and databases that connect the interface to the work happening behind it.",
    skills: ["Node.js", "PostgreSQL", "MongoDB", "Python"],
  },
  {
    number: "03",
    title: "From idea to interaction.",
    description:
      "Translating design challenges into practical digital experiences, from early layouts to working applications.",
    skills: [
      "Figma",
      "Responsive design",
      "Web applications",
      "Mobile applications",
    ],
  },
];

export default function SkillsPage() {
  return (
<section id="skills" tabIndex={-1} aria-label="Skills" className="about-section section-shell">
  <div className="section-heading">
    <div>
      <p className="eyebrow">02 / SKILLS & APPROACH</p>
      <h2 className="page-title">
        Curious by nature.
        <br />
        <span className="muted">Developer by craft.</span>
      </h2>
    </div>
    <p>
      I enjoy bridging the gap between complex backend logic and
      intuitive frontend design. My approach brings the whole experience
      into focus.
    </p>
  </div>
  <div className="skill-columns">
    {skillGroups.map((group) => (
      <article key={group.number}>
        <span className="skill-number">{group.number} /</span>
        <h3>{group.title}</h3>
        <p>{group.description}</p>
        <ul className="tags">
          {group.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </article>
    ))}
  </div>
  <a className="text-link" href="/Yoseph_Kiros_CV.pdf" download>
    Get to know my background — download CV <Arrow diagonal />
  </a>
</section>
  );
}
