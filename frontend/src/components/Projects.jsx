import React from "react";
import "../styles/Projects.css";

export default function Projects() {
  const projectList = [
    {
      id: 1,
      title: "SRS | Smart Reporting System",
      tech: "React.js · Node.js · PostgrSQL · Oracle SQL",
      desc: "Real-time smart reporting app with authentication and live updates.",
      image: "Project-3.png",
      link: "https://portfolio-frontend-mxqp.onrender.com",
    },
    {
      id: 2,
      title: "Inventory Management",
      tech: "React.js · Node.js · PostgrSQL",
      desc: "A full-stack inventory management system for managing inventory cross branches and departments.",
      image: "/public/project-1.webp",
      link: "https://inventory-management-1-ss7i.onrender.com",
    },
    {
      id: 3,
      title: "Claims Tracker",
      tech: "React.js · Node.js · PostgrSQL",
      desc: "A full-stack system for managing insurance claims across departments.",
      image: "/public/project-2.png",
      link: "https://claims-tracker.onrender.com",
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
          <a
            href={project.link}
            key={project.id}
            className="project-card"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              className="project-image-placeholder"
              src={project.image}
              alt={project.title}
            />
            <div className="project-info">
              <h3>{project.title}</h3>
              <p className="desc">{project.desc}</p>
              <p>{project.tech}</p>
              <div className="view-project">
                View Project <span>→</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
