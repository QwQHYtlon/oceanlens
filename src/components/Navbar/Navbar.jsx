import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, User, X } from 'lucide-react';
import BrandMark from '../BrandMark/BrandMark';
import Button from '../Button/Button';
import { navItems, isNavItemActive } from '../../data/navigation';
import { useAuth } from '../../contexts/authContext';
import './Navbar.css';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const [menuPath, setMenuPath] = useState(location.pathname);
  const isOpen = menuOpen && menuPath === location.pathname;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 1024) setMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setMenuOpen(!isOpen);
    setMenuPath(location.pathname);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar" aria-label="主要導覽">
      <div className="navbar__container">
        <Link to="/" className="navbar__logo" onClick={closeMenu} aria-label="OceanLens 海洋透視鏡 — 首頁">
          <BrandMark size={40} />
          <span className="navbar__logo-copy">
            <span className="navbar__logo-text">OceanLens</span>
            <span className="navbar__logo-subtitle">海洋透視鏡</span>
          </span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          onClick={toggleMenu}
          aria-label={isOpen ? '關閉選單' : '開啟選單'}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {isOpen && (
          <button
            type="button"
            className="navbar__backdrop"
            aria-label="關閉選單"
            onClick={closeMenu}
            tabIndex={-1}
          />
        )}

        <div
          id="primary-navigation"
          className={`navbar__menu ${isOpen ? 'navbar__menu--open' : ''}`}
        >
          <span className="navbar__menu-label">Explore OceanLens</span>
          <div className="navbar__links">
            {navItems.map((item, index) => {
              const active = isNavItemActive(item.path, location.pathname);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`navbar__link ${active ? 'navbar__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  <span className="navbar__link-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <Link
            to="/account"
            className={`navbar__account ${
              location.pathname.startsWith('/account') ? 'navbar__account--active' : ''
            }`}
            onClick={closeMenu}
            aria-current={location.pathname.startsWith('/account') ? 'page' : undefined}
          >
            <User size={15} aria-hidden="true" />
            <span>{user ? '帳號' : '登入'}</span>
            {user && <span className="navbar__account-dot" aria-hidden="true" />}
          </Link>

          <div className="navbar__cta">
            <Button to="/explore" variant="primary" size="small" onClick={closeMenu}>
              開始探索
              <ArrowUpRight size={15} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
