
/**
 * Splash Screen
 * Animated WardrobeX logo with elegant fade-in.
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/logo.svg';
import './SplashScreen.css';

export default function SplashScreen() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!loading) {
        if (user) {
          navigate('/home', { replace: true });
        } else {
          const hasOnboarded = localStorage.getItem('wardrobex-onboarded');
          navigate(hasOnboarded ? '/login' : '/onboarding', { replace: true });
        }
      }
    }, 2400);
    return () => clearTimeout(timer);
  }, [user, loading, navigate]);

  return (
    <div className="splash-screen">
      <div className="splash-bg-pattern" />
      <motion.div
        className="splash-content"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          className="splash-logo-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <img src={logoImg} alt="WardrobeX Logo" className="splash-logo-image" />
        </motion.div>

        <motion.p
          className="splash-tagline"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          Fashion Rental Marketplace
        </motion.p>

        <motion.div
          className="splash-loader"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 2, delay: 0.5, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  );
}
