import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function VerticalNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (path, id) => {
    if (window.innerWidth <= 1024) {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    } else {
      navigate(path);
    }
  };

  const items = [
    { num: "01", label: "Home", path: "/", id: "home" },
    { num: "02", label: "Skills", path: "/skills", id: "skills" },
    { num: "03", label: "Projects", path: "/projects", id: "projects" },
    { num: "04", label: "Contact", path: "/contact", id: "contact" },
  ];

  return (
    <aside className="side-nav">
      {items.map((item) => (
        <div
          key={item.num}
          className={`nav-group ${location.pathname === item.path ? "active" : ""}`}
          onClick={() => handleNav(item.path, item.id)}
          style={{ cursor: "pointer" }}
        >
          <div className="nav-info">
            <span className="nav-num">{item.num}</span>
            <span className="nav-label">{item.label}</span>
          </div>
          <div className="nav-indicator"></div>
        </div>
      ))}
    </aside>
  );
}
