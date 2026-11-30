import React, { useEffect, useRef, useState } from 'react';
import Arrow from './components/ui/Arrow';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import SkillsPage from './pages/SkillsPage';
import ContactPage from './pages/ContactPage';
import './index.css';

const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const menuButton = useRef(null);
  const main = useRef(null);
  const nextSection = navigation[(activeIndex + 1) % navigation.length];
  const isLastSection = activeIndex === navigation.length - 1;

  useEffect(() => {
    // Keep previously shared page URLs working as section links.
    const oldSection = window.location.pathname.replace(/^\/+|\/+$/g, '');
    const sectionId = navigation.some(section => section.id === oldSection)
      ? oldSection : window.location.hash.slice(1);
    if (navigation.some(section => section.id === oldSection)) {
      window.history.replaceState(null, '', `/${window.location.search}#${oldSection}`);
    }
    document.title = 'Yoseph Kiros | Web & Mobile Developer';
    const initialScroll = requestAnimationFrame(() => {
      if (sectionId) document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant' });
    });
    let frame = 0;
    function updateActiveSection() {
      frame = 0;
      const probe = window.innerHeight * .35;
      let index = 0;
      navigation.forEach((section, sectionIndex) => {
        if (document.getElementById(section.id).getBoundingClientRect().top <= probe) index = sectionIndex;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = navigation.length - 1;
      setActiveIndex(index);
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateActiveSection);
    }
    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(initialScroll);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = main.current.querySelectorAll('.section-heading, .project, .skill-columns article, .contact-copy, .contact-form');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });
    function configureReveals() {
      observer.disconnect();
      targets.forEach(target => {
        target.classList.toggle('reveal-ready', !motionPreference.matches);
        if (!motionPreference.matches) observer.observe(target);
      });
    }
    configureReveals();
    motionPreference.addEventListener('change', configureReveals);
    return () => {
      observer.disconnect();
      motionPreference.removeEventListener('change', configureReveals);
      targets.forEach(target => target.classList.remove('reveal-ready', 'is-visible'));
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    const media = window.matchMedia('(min-width: 1025px)');
    const onResize = () => { if (media.matches) setMenuOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onResize);
    };
  }, [menuOpen]);

  return <div className="portfolio-app">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Yoseph Kiros home">yk<span>.</span></a>
      <a className="header-contact" href="mailto:yosephkiros@outlook.com">Let’s talk <Arrow diagonal /></a>
      <button ref={menuButton} className="menu-toggle" aria-expanded={menuOpen} aria-controls="section-navigation" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '−' : '+'}</span>
      </button>
    </header>
    {menuOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} tabIndex={-1} />}
    <nav id="section-navigation" className={`vertical-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      <div className="nav-items" style={{ '--active-index': activeIndex, '--marker-opacity': 1 }}>
        {navigation.map(({ id, label }, index) => <a
          key={id}
          href={`#${id}`}
          onClick={() => setMenuOpen(false)}
          className={activeIndex === index ? 'active' : ''}
          aria-current={activeIndex === index ? 'location' : undefined}
          aria-label={label}
        >
          <span className="nav-number" aria-hidden="true">0{index}</span>
          <span className="nav-label">{label}</span>
        </a>)}
      </div>
    </nav>
    <a className={`nav-scroll${isLastSection ? ' to-top' : ''}`} href={`#${nextSection.id}`}>
      <span>{isLastSection ? 'Back to top' : 'Next section'}</span><Arrow />
    </a>
    <main id="main" className="portfolio-main" ref={main} tabIndex={-1}>
      <HomePage />
      <ProjectsPage />
      <SkillsPage />
      <ContactPage />
    </main>
    <footer className="site-footer"><span>© {new Date().getFullYear()} Yoseph Kiros</span></footer>
  </div>;
}
