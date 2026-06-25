/**
 * Navbar Component
 * Premium top navigation with glassmorphism effect.
 */
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Moon, Sun, Menu, X, LogOut, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { logout } from '../../services/auth';
import { subscribeToNotifications } from '../../services/notifications';
import logoImg from '../../assets/logo.svg';
import './Navbar.css';

export default function Navbar() {
  const { user, userData } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToNotifications(user.uid, (data) => {
      setUnreadCount(data.filter(n => !n.read).length);
    });
    return () => unsubscribe();
  }, [user]);

  // Hide navbar on auth pages
  const hideNavPages = ['/', '/login', '/signup', '/onboarding'];
  if (hideNavPages.includes(location.pathname)) return null;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/home" className="navbar-logo">
          <img src={logoImg} alt="WardrobeX Logo" className="logo-image" />
        </Link>

        <div className="navbar-actions">
          <button className="navbar-icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {user && (
            <>
              <Link to="/chat" className="navbar-icon-btn desktop-only-icon" aria-label="Messages">
                <MessageCircle size={20} />
              </Link>

              <Link to="/notifications" className="navbar-icon-btn" aria-label="Notifications">
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-dot" />}
              </Link>

              <button className="navbar-icon-btn mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              <Link to="/profile" className="navbar-avatar">
                {userData?.photo ? (
                  <img src={userData.photo} alt={userData.name} />
                ) : (
                  <span className="avatar-initials">
                    {(userData?.name || user?.email || '?')[0].toUpperCase()}
                  </span>
                )}
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="navbar-mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Link to="/home" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/explore" onClick={() => setMenuOpen(false)}>Explore</Link>
            <Link to="/listing/new" onClick={() => setMenuOpen(false)}>Add Listing</Link>
            <Link to="/chat" onClick={() => setMenuOpen(false)}>Messages</Link>
            <Link to="/my-listings" onClick={() => setMenuOpen(false)}>My Listings</Link>
            <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
            <Link to="/settings" onClick={() => setMenuOpen(false)}>Settings</Link>
            <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="mobile-logout-btn">
              <LogOut size={16} /> Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
