import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../src/logo-22.webp";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <img
        className="logo"
        src={logo}
        alt="Logo"
        onClick={() => navigate("/")}
        style={{ cursor: "pointer" }}
      />
      {/* Added 'desktop-only' class */}
      <button
        className="contact-btn desktop-only"
        onClick={() => navigate("/contact")}
      >
        Contact Me
      </button>
    </nav>
  );
}
