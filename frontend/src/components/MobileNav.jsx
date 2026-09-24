import React, { useState, useEffect } from "react";
import "../styles/MobileNav.css";

const Icons = {
  Menu: () => (
    <svg
      stroke="currentColor"
      fill="currentColor"
      strokeWidth="0"
      viewBox="0 0 20 20"
      height="1.5em"
      width="1.5em"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM7 10a1 1 0 011-1h8a1 1 0 110 2H8a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
        clipRule="evenodd"
      ></path>
    </svg>
  ),
  Close: () => (
    <svg
      stroke="currentColor"
      fill="currentColor"
      strokeWidth="0"
      viewBox="0 0 20 20"
      height="1.5em"
      width="1.5em"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
        clipRule="evenodd"
      ></path>
    </svg>
  ),
};

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const items = [
    { num: "01", label: "Home", id: "home" },
    { num: "02", label: "Skills", id: "skills" },
    { num: "03", label: "Projects", id: "projects" },
    { num: "04", label: "Contact", id: "contact" },
  ];

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-25% 0px -25% 0px",
      threshold: 0.1,
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    };

    const observer = new IntersectionObserver(
      observerCallback,
      observerOptions,
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleScroll = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setIsOpen(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          className="menu-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open Menu" // Added for Accessibility score
        >
          <Icons.Menu />
        </button>
      )}

      <div className={`mobile-sidebar ${isOpen ? "open" : ""}`}>
        <button
          className="close-toggle"
          onClick={() => setIsOpen(false)}
          aria-label="Close Menu" // Added for Accessibility score
        >
          <Icons.Close />
        </button>

        <div className="mobile-nav-links">
          {items.map((item) => (
            <div
              key={item.num}
              className={`mobile-nav-item ${activeSection === item.id ? "active" : ""}`}
              onClick={() => handleScroll(item.id)}
            >
              <span className="mobile-num">{item.num}</span>
              <span className="mobile-label">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`mobile-overlay ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(false)}
      />
    </>
  );
}
