import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Arrow from './components/ui/Arrow';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import SkillsPage from './pages/SkillsPage';
import ContactPage from './pages/ContactPage';
import useRouteScroll from './hooks/useRouteScroll';
import './index.css';

const navigation = [
  { path: '/', label: 'Home' },
  { path: '/projects', label: 'Work' },
  { path: '/skills', label: 'Skills' },
  { path: '/contact', label: 'Contact' },
];
const legacyPaths = { '#home': '/', '#projects': '/projects', '#skills': '/skills', '#contact': '/contact' };
const routePaths = navigation.map(page => page.path);

function PortfolioLayout() {
  const { pathname, state } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const main = useRef(null);
  const previousPath = useRef(null);
  const activeIndex = navigation.findIndex(page => page.path === pathname);
  const nextPage = navigation[(activeIndex + 1) % navigation.length];
  const isLastPage = activeIndex === navigation.length - 1;
  const leavingDirection = useRouteScroll(routePaths, !menuOpen);

  useLayoutEffect(() => {
    window.scrollTo({ top: state?.scrollTo === 'bottom' ? document.documentElement.scrollHeight : 0, left: 0, behavior: 'instant' });
    const label = navigation.find(page => page.path === pathname)?.label || 'Page not found';
    document.title = `${label} | Yoseph Kiros — Web & Mobile Developer`;
    if (previousPath.current !== null && previousPath.current !== pathname) {
      main.current?.focus({ preventScroll: true });
    }
    previousPath.current = pathname;
  }, [pathname, state]);

  useEffect(() => {
    setMenuOpen(false);
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = main.current.querySelectorAll('.section-heading, .project, .skill-columns article, .contact-copy, .contact-form');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    function configureReveals() {
      observer.disconnect();
      targets.forEach(target => {
        if (motionPreference.matches) {
          target.classList.remove('reveal-ready');
        } else {
          target.classList.add('reveal-ready');
          observer.observe(target);
        }
      });
    }
    configureReveals();
    motionPreference.addEventListener('change', configureReveals);
    return () => {
      observer.disconnect();
      motionPreference.removeEventListener('change', configureReveals);
      targets.forEach(target => target.classList.remove('reveal-ready', 'is-visible'));
    };
  }, [pathname]);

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
      <Link className="wordmark" to="/" aria-label="Yoseph Kiros home">yk<span>.</span></Link>
      <a className="header-contact" href="mailto:yosephkiros@outlook.com">Let’s talk <Arrow diagonal /></a>
      <button ref={menuButton} className="menu-toggle" aria-expanded={menuOpen} aria-controls="section-navigation" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '−' : '+'}</span>
      </button>
    </header>
    {menuOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} tabIndex={-1} />}
    <nav id="section-navigation" className={`vertical-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      <div className="nav-items" style={{ '--active-index': Math.max(0, activeIndex), '--marker-opacity': activeIndex < 0 ? 0 : 1 }}>
        {navigation.map(({ path, label }, index) => <NavLink
          key={path}
          to={path}
          end
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => isActive ? 'active' : ''}
          aria-label={label}
        >
          <span className="nav-number" aria-hidden="true">0{index}</span>
          <span className="nav-label">{label}</span>
        </NavLink>)}
      </div>
    </nav>
    <Link className={`nav-scroll${isLastPage ? ' to-top' : ''}`} to={nextPage.path}>
      <span>{isLastPage ? 'Back to home' : 'Next page'}</span><Arrow />
    </Link>
    <main id="main" className="route-main" ref={main} tabIndex={-1}>
      <div key={pathname} className={`route-page${leavingDirection ? ' is-leaving' : ''}`} style={{ '--route-direction': leavingDirection || state?.direction || 1 }}><Outlet /></div>
    </main>
    {pathname === '/contact' && <footer className="site-footer"><span>© {new Date().getFullYear()} Yoseph Kiros</span></footer>}
  </div>;
}

function NotFoundPage() {
  return <section className="section-shell not-found">
    <p className="eyebrow">404 / PAGE NOT FOUND</p>
    <h1 className="page-title">This page isn’t here.</h1>
    <p>Head back home to explore my work, skills, and contact details.</p>
    <Link className="button button-primary" to="/">Go home <Arrow /></Link>
  </section>;
}

export default function App() {
  const location = useLocation();
  const legacyPath = legacyPaths[location.hash];
  if (legacyPath) return <Navigate to={{ pathname: legacyPath, search: location.search }} replace />;
  return <Routes>
    <Route element={<PortfolioLayout />}>
      <Route index element={<HomePage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="skills" element={<SkillsPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>;
}
