import React from "react";
import Arrow from "../components/ui/Arrow";
import ProjectCarousel from "../components/ProjectCarousel";

const projects = [
  {
    title: "Smart Reporting System",
    category: "Reporting / Web application",
    description:
      "A full-stack reporting project connecting a React interface with a Node.js backend and PostgreSQL database.",
    screenshots: [
      {
        src: "/screenshots/smart-reporting/daily.webp",
        label: "Daily overview",
        width: 1366,
        height: 710,
      },
      {
        src: "/screenshots/smart-reporting/login.webp",
        label: "Login screen",
        width: 1366,
        height: 633,
      },
      {
        src: "/screenshots/smart-reporting/monthly.webp",
        label: "Monthly overview",
        width: 1366,
        height: 761,
      },
      {
        src: "/screenshots/smart-reporting/underwriting-statistics.webp",
        label: "Underwriting statistics",
        width: 1366,
        height: 772,
      },
      {
        src: "/screenshots/smart-reporting/claims-statistics.webp",
        label: "Claims statistics",
        width: 1366,
        height: 832,
      },
    ],
    tags: ["React", "Node.js", "PostgreSQL"],
    tone: "sand",
  },
  {
    title: "Inventory Management",
    category: "Operations / Web application",
    description:
      "Bringing inventory across branches and departments into one place. A full-stack application built to make everyday operations easier to manage.",
    screenshots: [
      {
        src: "/screenshots/inventory/login.webp",
        label: "Login screen",
        width: 1366,
        height: 633,
      },
      {
        src: "/screenshots/inventory/dashboard.webp",
        label: "Dashboard",
        width: 1366,
        height: 1027,
      },
      {
        src: "/screenshots/inventory/inventory.webp",
        label: "Inventory",
        width: 1366,
        height: 961,
      },
      {
        src: "/screenshots/inventory/manage-inventory.webp",
        label: "Manage inventory",
        width: 1366,
        height: 708,
      },
      {
        src: "/screenshots/inventory/requests.webp",
        label: "Requests",
        width: 1366,
        height: 821,
      },
      {
        src: "/screenshots/inventory/reports.webp",
        label: "Reports",
        width: 1366,
        height: 889,
      },
    ],
    tags: ["React", "Full-stack"],
    href: "https://inventory-management-1-ss7i.onrender.com",
    tone: "sage",
  },
  {
    title: "Claims Tracker",
    category: "Insurance / Web application",
    description:
      "A clearer way to manage insurance claims across departments, with a focused interface for keeping work organized.",
    screenshots: [
      {
        src: "/screenshots/claims/login.webp",
        label: "Login screen",
        width: 1366,
        height: 633,
      },
      {
        src: "/screenshots/claims/dashboard.webp",
        label: "Dashboard",
        width: 1366,
        height: 777,
      },
      {
        src: "/screenshots/claims/register.webp",
        label: "Register claim",
        width: 1366,
        height: 694,
      },
      {
        src: "/screenshots/claims/registered-claims.webp",
        label: "Registered claims",
        width: 1366,
        height: 870,
      },
      {
        src: "/screenshots/claims/reports.webp",
        label: "Reports",
        width: 1366,
        height: 694,
      },
      {
        src: "/screenshots/claims/edit-claims.webp",
        label: "Edit Claims",
        width: 1366,
        height: 918,
      },
    ],
    tags: ["React", "Node.js"],
    href: "https://claims-tracker.onrender.com",
    tone: "lavender",
  },
];

export default function ProjectsPage() {
  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-label="Selected work"
      className="work-section section-shell"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 / SELECTED WORK</p>
          <h2 className="page-title">
            Real problems.
            <br />
            <span className="muted">Considered solutions.</span>
          </h2>
        </div>
        <p>
          A selection of web applications I’ve built, connecting thoughtful
          interfaces with practical functionality.
        </p>
      </div>
      <div className="project-list">
        {projects.map((project, index) => (
          <article
            className={`project${project.screenshots ? " project-gallery" : ""}`}
            key={project.title}
          >
            <div
              className={`project-visual ${project.tone}${project.screenshots ? " has-carousel" : ""}`}
            >
              {!project.screenshots && (
                <span className="project-number">0{index + 1} / PROJECT</span>
              )}
              {project.screenshots ? (
                <ProjectCarousel
                  screenshots={project.screenshots}
                  title={project.title}
                />
              ) : (
                <img
                  src={project.image}
                  alt={`${project.title} application interface`}
                  loading="lazy"
                  width="1200"
                  height="750"
                />
              )}
            </div>
            <div className="project-detail">
              <p className="eyebrow">
                {project.screenshots && `0${index + 1} / `}
                {project.category}
              </p>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <ul className="tags" aria-label="Technologies">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              {project.href ? (
                <a
                  className="project-link"
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore project <Arrow diagonal />
                </a>
              ) : (
                <span className="project-note">Project showcase</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
