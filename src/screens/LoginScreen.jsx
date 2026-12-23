/**
 * Login Screen — Parul University Campus Edition
 * Adapted from Stitch PUSignIn.html with all existing Firebase auth logic preserved.
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Download } from 'lucide-react';
import { getDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { login, loginWithGoogle } from '../services/auth';
import { sendOTPEmail } from '../services/email';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { InstallGuideSheet } from '../components/pwa/InstallUI';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-signin-hero.webp';
import './LoginScreen.css';

export default function LoginScreen() {
  const navigate = useNavigate();
  const { isInstalled, isIOS, isInApp, inAppName, guideOpen, install, closeGuide } = useInstallPrompt();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [unverifiedUser, setUnverifiedUser] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    setUnverifiedUser(null);
    try {
      await login(email, password);
      navigate('/home', { replace: true });
    } catch (err) {
      try {
        const otpDoc = await getDoc(doc(db, 'emailVerification', email));
        if (otpDoc.exists() && !otpDoc.data().verified) {
          setUnverifiedUser({ email, fullName: otpDoc.data().fullName || 'User', password });
          setError('Your email is not verified. Please verify your email before logging in.');
          setLoading(false);
          return;
        }
      } catch (dbErr) {
        console.error('Error checking verification status', dbErr);
      }
      setError(err.message.includes('invalid') ? 'Invalid email or password' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    try {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'emailVerification', unverifiedUser.email), {
        email: unverifiedUser.email,
        fullName: unverifiedUser.fullName,
        otp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false,
      });

      await sendOTPEmail(unverifiedUser.email, unverifiedUser.fullName, otp);

      navigate('/verify-email', {
        state: {
          email: unverifiedUser.email,
          fullName: unverifiedUser.fullName,
          password: unverifiedUser.password,
        },
      });
    } catch {
      setError('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      const signedInUser = await loginWithGoogle();
      if (signedInUser) {
        navigate('/home', { replace: true });
      }
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-blocked') {
        setError('Sign-in popup was blocked by your browser. Please allow popups or sign in with your email and password above.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Google sign-in was closed before finishing. Try again or use email & password sign-in above.');
      } else {
        setError('Google sign-in failed. Please try again or use your email and password.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <motion.main
      className="wx-login-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
    >
      <PuCampusHero
        image={heroImg}
        alt="Parul University students walking across sunlit campus courtyard in smart-casual attire"
        headlineLead="Your Campus Wardrobe,"
        headlineItalic="Upgraded."
        subtitle="Rent verified Ethnic Day, Freshers, Farewell & Placement outfits directly from fellow Parul University students."
        activeDot={0}
        totalDots={4}
        animateEntrance
      />

      <section className="wx-login-form-col wx-pu-form-col">
        <div className="wx-login-glow" aria-hidden="true" />

        <motion.div
          className="wx-login-container wx-pu-form-inner"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <header className="wx-login-header">
            <Link to="/" className="wx-login-brand">
              <BrandMonogram size={40} stacked />
            </Link>
            <span className="wx-login-tagline">Parul University</span>

            <div className="wx-login-heading-group">
              <h2 className="wx-login-title">Welcome back</h2>
              <p className="wx-login-subtitle">Sign in to explore campus outfits &amp; bookings</p>
            </div>
          </header>

          {error && (
            <motion.div
              className="wx-login-error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
            >
              {error}
              {unverifiedUser && (
                <button type="button" onClick={handleResendVerification} className="wx-login-resend-btn">
                  Resend Verification OTP
                </button>
              )}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="wx-login-form">
            <label className="wx-login-field">
              <span className="wx-login-label">Email address</span>
              <div className="wx-login-input-wrap">
                <span className="wx-login-input-icon" aria-hidden="true">
                  <Mail size={16} strokeWidth={1.75} />
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@paruluniversity.ac.in or gmail"
                  required
                  className="wx-login-input"
                />
              </div>
            </label>

            <div className="wx-login-field">
              <label className="wx-login-field">
                <span className="wx-login-label">Password</span>
                <div className="wx-login-input-wrap">
                  <span className="wx-login-input-icon" aria-hidden="true">
                    <Lock size={16} strokeWidth={1.75} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="wx-login-input"
                  />
                  <button
                    type="button"
                    className="wx-login-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                  </button>
                </div>
              </label>

              <div className="wx-login-forgot-row">
                <button type="button" className="wx-login-forgot-btn" onClick={() => navigate('/forgot-password')}>
                  Forgot password?
                </button>
              </div>
            </div>

            <button type="submit" className="wx-login-btn-primary" disabled={loading || googleLoading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" aria-hidden="true" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </>
              )}
            </button>

            <div className="wx-login-divider">
              <span className="wx-login-divider-line" aria-hidden="true" />
              <span className="wx-login-divider-text">OR</span>
              <span className="wx-login-divider-line" aria-hidden="true" />
            </div>

            <button
              type="button"
              className="wx-login-btn-secondary"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
            >
              {googleLoading ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" aria-hidden="true" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </form>

          <footer className="wx-login-footer wx-login-footer--compact">
            <p className="wx-login-footer-text">
              New on campus?
              <Link to="/signup" className="wx-login-signup-link">
                Create an account
              </Link>
            </p>
            <div className="wx-login-security">
              <Lock size={12} color="#856834" strokeWidth={1.75} aria-hidden="true" />
              <span>Verified peer-to-peer rentals · Built for PU students</span>
            </div>
            {!isInstalled && (
              <button type="button" className="wx-login-install-link" onClick={install}>
                <Download size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>Install WardrobeX app</span>
              </button>
            )}
          </footer>
        </motion.div>

        <div className="wx-pu-disclaimer">
          Student-built marketplace for Parul University community.
        </div>
      </section>

      <InstallGuideSheet
        open={guideOpen}
        onClose={closeGuide}
        isIOS={isIOS}
        isInApp={isInApp}
        inAppName={inAppName}
      />
    </motion.main>
  );
}
