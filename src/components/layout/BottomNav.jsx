/**
 * BottomNav Component
 * Mobile-style bottom navigation bar with active indicator.
 */
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, PlusCircle, MessageCircle, User } from 'lucide-react';
import { motion } from 'framer-motion';
import './BottomNav.css';

const navItems = [
  { path: '/home', icon: Home, label: 'Home' },
  { path: '/explore', icon: Search, label: 'Explore' },
  { path: '/listing/new', icon: PlusCircle, label: 'List', isAdd: true },
  { path: '/chat', icon: MessageCircle, label: 'Messages' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on auth and splash pages
  const hidePages = ['/', '/login', '/signup', '/onboarding'];
  if (hidePages.includes(location.pathname)) return null;

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map(({ path, icon: Icon, label, isAdd }) => {
          const isActive = location.pathname === path ||
            (path === '/home' && location.pathname.startsWith('/home'));

          return (
            <button
              key={path}
              className={`bottom-nav-item ${isActive ? 'active' : ''} ${isAdd ? 'add-btn' : ''}`}
              onClick={() => navigate(path)}
              aria-label={label}
            >
              {isAdd ? (
                <motion.div
                  className="add-btn-circle"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon size={24} />
                </motion.div>
              ) : (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                  <span className="bottom-nav-label">{label}</span>
                  {isActive && (
                    <motion.div
                      className="bottom-nav-indicator"
                      layoutId="bottom-nav-indicator"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
