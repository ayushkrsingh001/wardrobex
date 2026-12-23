/**
 * Splash Screen — Parul University Campus Edition
 * Adapted from Stitch PUSplash.html.
 * Stays on screen until the user clicks to transition smoothly into Sign In / Create Account.
 */
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import splashBg from '../assets/pu/pu-splash-hero.webp';
import './SplashScreen.css';

export default function SplashScreen({ onEnter }) {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [exiting, setExiting] = useState(false);

  // Keep iOS Dynamic Island / status bar dark (#111111) while SplashScreen is visible
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevThemeColor = meta?.getAttribute('content') || '#FAFAFA';
    const prevBodyBg = document.body.style.backgroundColor;
    const prevHtmlBg = document.documentElement.style.backgroundColor;

    meta?.setAttribute('content', '#111111');
    document.body.style.backgroundColor = '#111111';
    document.documentElement.style.backgroundColor = '#111111';

    return () => {
      meta?.setAttribute('content', prevThemeColor);
      document.body.style.backgroundColor = prevBodyBg;
      document.documentElement.style.backgroundColor = prevHtmlBg;
    };
  }, []);

  const navigateWithTransition = (target) => {
    if (loading || exiting) return;
    setExiting(true);
    const dest = user ? '/home' : target;
    setTimeout(() => {
      if (onEnter) onEnter();
      navigate(dest, { replace: true });
    }, 620);
  };

  return (
    <motion.main className="wx-splash" initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
      <motion.img
        src={splashBg}
        alt="Parul University illuminated night festival stage with warm spotlights and live performance"
        className="wx-splash-bg"
        animate={exiting ? { scale: 1.04, opacity: 0 } : { scale: 1, opacity: 0.78 }}
        transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
      />
      <div className="wx-splash-scrim-radial" aria-hidden="true" />
      <div className="wx-splash-scrim-vertical" aria-hidden="true" />

      {/* Top Floating Header Bar */}
      <motion.header
        className="wx-splash-header"
        animate={exiting ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div aria-hidden="true" />

        <Link
          to="/login"
          className="wx-splash-signin"
          onClick={(e) => {
            e.preventDefault();
            navigateWithTransition('/login');
          }}
        >
          <span>Sign In</span>
          <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </motion.header>

      {/* Centerpiece Hero */}
      <motion.section
        className="wx-splash-center"
        animate={exiting ? { opacity: 0, y: -26, scale: 0.96 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }}
        >
          <svg width="76" height="76" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="20" cy="20" r="19" stroke="#C9A96E" strokeWidth="0.9" />
            <path d="M11.5 14L15.5 26L20 16.5L24.5 26L28.5 14" stroke="#FAF7F2" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 14L24 26M24 14L16 26" stroke="#C9A96E" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.9" />
          </svg>
        </motion.div>

        <motion.div
          className="wx-splash-brand"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.2, 0, 0, 1] }}
        >
          <h1 className="wx-splash-wordmark">WardrobeX</h1>
          <div className="wx-splash-rule" aria-hidden="true" />
          <p className="wx-splash-tagline">Curated campus fashion, shared.</p>
          <p className="wx-splash-subtitle">
            Rent verified Ethnic Day, Freshers, Farewell &amp; Placement outfits from fellow PU students.
          </p>
        </motion.div>

        <motion.div
          className="wx-splash-actions"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
        >
          <motion.button
            type="button"
            className="wx-splash-cta"
            onClick={() => navigateWithTransition('/login')}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <span>Enter the Atelier</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </motion.button>

          <Link
            to="/signup"
            className="wx-splash-secondary"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition('/signup');
            }}
          >
            New here? Create campus account
          </Link>
        </motion.div>
      </motion.section>

      {/* Bottom Trust & Social Proof Footer */}
      <motion.footer
        className="wx-splash-footer"
        animate={exiting ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="wx-splash-trust-bar">
          <span>1,200+ PU Students</span>
          <span className="wx-splash-trust-sep" aria-hidden="true" />
          <span>PIT · PIET · PIMR &amp; More</span>
          <span className="wx-splash-trust-sep" aria-hidden="true" />
          <span>Safe Campus Handover</span>
        </div>

        <div className="wx-splash-sheen-wrap">
          <div className="wx-splash-sheen" aria-hidden="true" />
          <span className="wx-splash-caption">
            Student-built fashion rental community for Parul University
          </span>
        </div>
      </motion.footer>

      {/* Smooth alabaster veil transition into Login / Signup */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 1 : 0 }}
        transition={{ duration: 0.55, delay: exiting ? 0.08 : 0, ease: [0.4, 0, 0.2, 1] }}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'var(--bg-primary, #FAFAFA)',
          pointerEvents: 'none',
          zIndex: 50,
        }}
      />
    </motion.main>
  );
}
