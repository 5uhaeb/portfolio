import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const LoginModal = lazy(() => import('./LoginModal.jsx'));
const links = [['/', 'Overview'], ['/projects', 'Projects'], ['/skills', 'Skills'], ['/education', 'Education'], ['/certificates', 'Certifications']];

export default function Sidebar() {
  const { isAdmin, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const menuButton = useRef(null);
  const { pathname, hash } = useLocation();

  useEffect(() => { setMenuOpen(false); }, [pathname, hash]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* Browsing with storage disabled. */ }
  }, [dark]);
  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('#primary-nav a')?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return <>
    <header className="site-header">
      <div className="header-inner">
        <NavLink to="/" className="wordmark" aria-label="Suhaeb Shaik home"><span className="monogram" aria-hidden="true">S</span><span>Suhaeb Shaik</span></NavLink>
        <nav id="primary-nav" className={`primary-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
          {isAdmin && <NavLink to="/experience" onClick={() => setMenuOpen(false)}>Activities</NavLink>}
          <Link to="/#contact" className="nav-contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button mobile-menu" ref={menuButton} type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuOpen(value => !value)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
          <button className="icon-button" type="button" aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} onClick={() => setDark(value => !value)}><Icon name={dark ? 'sun' : 'moon'} size={19} /></button>
          <Link className="header-contact" to="/#contact">Contact <Icon name="external" size={17} /></Link>
        </div>
      </div>
    </header>
    <div className="admin-access"><button type="button" onClick={isAdmin ? logout : () => setLoginOpen(true)}>{isAdmin ? 'Sign out of admin' : 'Admin login'}</button></div>
    {loginOpen && <Suspense fallback={null}><LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} /></Suspense>}
  </>;
}
