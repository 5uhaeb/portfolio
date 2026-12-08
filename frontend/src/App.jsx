import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import Icon from './components/Icon.jsx';
import { projects } from './content/projects';
import { profile, siteUrl } from './content/profile.js';

const Skills = lazy(() => import('./pages/Skills.jsx'));
const Projects = lazy(() => import('./pages/Projects.jsx'));
const CaseStudy = lazy(() => import('./pages/CaseStudy.jsx'));
const Experience = lazy(() => import('./pages/Experience.jsx'));
const Certificates = lazy(() => import('./pages/Certificates.jsx'));
const pageTitles = { '/projects': 'Projects', '/skills': 'Technical skills', '/education': 'Education', '/experience': 'Experience and activities', '/certificates': 'Certifications' };

export default function App() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    const main = document.getElementById('main-content');
    if (pathname !== previousPath.current) main?.focus({ preventScroll: true });
    previousPath.current = pathname;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    const project = projects.find(item => pathname === `/projects/${item.slug}`);
    const title = project?.title || pageTitles[pathname] || (pathname === '/' ? 'Software engineering portfolio' : 'Page not found');
    document.title = `${title} | ${profile.name}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', siteUrl + pathname);
  }, [pathname, hash]);

  return <div className="layout">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Sidebar />
    <main id="main-content" tabIndex={-1} className="main">
      <Suspense fallback={<div role="status" className="section-loading">Loading section…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<CaseStudy />} />
          <Route path="/education" element={<Experience kind="education" />} />
          <Route path="/experience" element={<Experience kind="experience" />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="*" element={<div className="section-page"><h1>Page not found</h1><Link to="/" className="btn btn-ember">Back to overview <Icon /></Link></div>} />
        </Routes>
      </Suspense>
    </main>
    <footer className="site-footer">
      <Link to="/" className="footer-name">{profile.name}</Link>
      <div className="footer-links">
        <a href={profile.socials.github} target="_blank" rel="noopener noreferrer">GitHub <Icon name="external" size={15} /></a>
        <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="external" size={15} /></a>
        <Link to="/#contact">Contact <Icon size={15} /></Link>
      </div>
      <span className="footer-note">© {new Date().getFullYear()}</span>
    </footer>
  </div>;
}
