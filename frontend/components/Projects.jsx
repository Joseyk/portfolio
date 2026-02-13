import React from "react";
import "../styles/Projects.css";

export default function Projects() {
  const projectList = [
    {
      id: 1,
      title: "Modern E-Commerce",
      tech: "React · Stripe",
      image: "project1.jpg",
    },
    {
      id: 2,
      title: "AI Dashboard",
      tech: "Next.js · Tailwind",
      image: "project2.jpg",
    },
    {
      id: 3,
      title: "Social Platform",
      tech: "Firebase · React",
      image: "project3.jpg",
    },
  ];

  return (
    <div className="projects">
      <div className="projects-header">
        <h2 className="section-title">
          Featured <span className="gray-text">Work</span>
        </h2>
        <p className="projects-desc">
          A selection of my recent web development projects.
        </p>
      </div>

      <div className="projects-grid">
        {projectList.map((project) => (
          <div key={project.id} className="project-card">
            <div className="project-image-placeholder">
              <span>{project.title} Image</span>
            </div>
            <div className="project-info">
              <h3>{project.title}</h3>
              <p>{project.tech}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
