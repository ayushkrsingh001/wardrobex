/**
 * Navbar Component
 * Editorial luxury top navigation bar matching WardrobeX Stitch design system.
 */
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Moon, Sun, Menu, X, LogOut, MessageCircle, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { logout } from '../../services/auth';
import { subscribeToNotifications } from '../../services/notifications';
import BrandMonogram from '../common/BrandMonogram';
import './Navbar.css';

export default function Navbar() {
  const { user, userData } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToNotifications(user.uid, (data) => {
      setUnreadCount(data.filter((n) => !n.read).length);
    });
    return () => unsubscribe();
  }, [user]);

  const hideNavPages = ['/', '/login', '/signup', '/onboarding', '/verify-email', '/forgot-password', '/verify-reset-otp', '/reset-password'];
  if (hideNavPages.includes(location.pathname)) return null;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error(err);
    }
  };

  const displayName = userData?.name || user?.displayName || user?.email?.split('@')[0] || 'Member';
  const shortName = displayName.split(' ')[0];
  const initial = (displayName[0] || 'M').toUpperCase();

  const navLinks = [
    { path: '/home', label: 'Home' },
    { path: '/explore', label: 'Explore' },
    { path: '/listing/new', label: 'List a Piece' },
    { path: '/profile', label: 'My Wardrobe' },
  ];

  return (
    <header className={`wx-navbar ${scrolled ? 'wx-navbar--scrolled' : ''}`}>
      <div className="wx-navbar-inner">
        <Link to="/home" className="wx-navbar-brand">
          <BrandMonogram size={32} />
        </Link>

        <nav className="wx-navbar-links" aria-label="Primary">
          {navLinks.map(({ path, label }) => {
            const isActive =
              location.pathname === path ||
              (path === '/home' && location.pathname === '/home') ||
              (path === '/profile' && location.pathname.startsWith('/profile'));
            return (
              <Link
                key={path}
                to={path}
                className={`wx-navbar-link ${isActive ? 'is-active' : ''}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="wx-navbar-actions">
          <Link to="/explore" className="wx-navbar-icon-btn desktop-only-icon" aria-label="Search collection">
            <Search size={18} strokeWidth={1.75} />
          </Link>

          <button
            type="button"
            className="wx-navbar-icon-btn wx-theme-toggle-btn"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                className="wx-theme-icon-wrap"
                initial={{ opacity: 0, rotate: -90, scale: 0.45 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.45 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                {theme === 'light' ? (
                  <Moon size={18} strokeWidth={1.75} />
                ) : (
                  <Sun size={18} strokeWidth={1.75} color="#C9A96E" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          {user && (
            <>
              <Link to="/chat" className="wx-navbar-icon-btn desktop-only-icon" aria-label="Messages">
                <MessageCircle size={18} strokeWidth={1.75} />
              </Link>

              <Link to="/notifications" className="wx-navbar-icon-btn" aria-label="Notifications">
                <Bell size={18} strokeWidth={1.75} />
                {unreadCount > 0 && <span className="wx-notif-dot" />}
              </Link>

              <span className="wx-navbar-divider desktop-only-icon" aria-hidden="true" />

              <Link to="/profile" className="wx-navbar-profile-pill">
                <span className="wx-navbar-avatar">
                  {userData?.photo ? (
                    <img src={userData.photo} alt={displayName} />
                  ) : (
                    <span>{initial}</span>
                  )}
                </span>
                <span className="wx-navbar-profile-name">{shortName}</span>
              </Link>

              <button
                className="wx-navbar-icon-btn mobile-menu-btn"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="wx-navbar-mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Link to="/home" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/explore" onClick={() => setMenuOpen(false)}>Explore Collection</Link>
            <Link to="/listing/new" onClick={() => setMenuOpen(false)}>List a Piece</Link>
            <Link to="/chat" onClick={() => setMenuOpen(false)}>Messages</Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile &amp; Rentals</Link>
            <Link to="/settings" onClick={() => setMenuOpen(false)}>Settings</Link>
            <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="wx-mobile-logout-btn">
              <LogOut size={16} /> Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
