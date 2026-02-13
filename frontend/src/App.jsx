import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import "./index.css";
import "../styles/Navbar.css";
import "../styles/Hero.css";
import "../styles/VerticalNav.css";
import "../styles/MobileNav.css";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import VerticalNav from "../components/VerticalNav";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Contact from "../components/Contact";
import MobileNav from "../components/MobileNav";

function AnimatedRoutes() {
  const location = useLocation();
  const isMobile = window.innerWidth <= 1024;

  if (isMobile) {
    return (
      <main className="main scroll-layout">
        <section id="home">
          <Navbar />
          <Hero />
        </section>
        <section id="skills">
          <Skills />
        </section>
        <section id="projects">
          <Projects />
        </section>
        <section id="contact">
          <Contact isMobile={isMobile} />
        </section>
      </main>
    );
  }

  // ON DESKTOP: Keep your original Routing logic
  return (
    <main className="main" key={location.pathname}>
      <Routes location={location}>
        <Route
          path="/"
          element={
            <section id="home">
              <Navbar />
              <Hero />
            </section>
          }
        />
        <Route
          path="/skills"
          element={
            <section id="skills">
              <Skills />
            </section>
          }
        />
        <Route
          path="/projects"
          element={
            <section id="projects">
              <Projects />
            </section>
          }
        />
        <Route
          path="/contact"
          element={
            <section id="contact">
              <Contact />
            </section>
          }
        />
      </Routes>
    </main>
  );
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <VerticalNav />
        <MobileNav />
        <AnimatedRoutes />
      </div>
    </Router>
  );
}

export default App;
