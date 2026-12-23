/**
 * Signup Screen — Parul University Campus Edition
 * Adapted from Stitch PUCreateAccount.html with all existing OTP/Firebase logic preserved.
 */
import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, MailCheck, Loader2 } from 'lucide-react';
import { fetchSignInMethodsForEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { loginWithGoogle } from '../services/auth';
import { sendOTPEmail } from '../services/email';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-signup-hero.webp';
import './LoginScreen.css';

export default function SignupScreen() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 6) score += 1;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score += 1;
    return score === 0 ? 1 : score;
  }, [password]);

  const strengthClass =
    passwordStrength === 1
      ? 'wx-strength-segment--weak'
      : 'wx-strength-segment--medium';

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      if (methods.length > 0) {
        setError('An account with this email already exists');
        setLoading(false);
        return;
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'emailVerification', email), {
        email,
        fullName,
        otp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false,
      });

      await sendOTPEmail(email, fullName, otp);

      navigate('/verify-email', {
        state: { fullName, email, password },
      });
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during signup');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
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
        setError('Sign-in popup was blocked by your browser. Please allow popups or create your account with email above.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Google sign-in was closed before finishing. Try again or sign up with email above.');
      } else {
        setError('Google sign-in failed. Please try again or create your account with email.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="wx-login-page">
      <PuCampusHero
        image={heroImg}
        alt="Parul University students celebrating Ethnic Day on campus lawn in traditional silk kurtas and lehengas"
        headlineLead="Wear More. Spend Less"
        headlineItalic="on Campus."
        subtitle="Rent outfits or earn from your hostel closet on Parul University campus."
        activeDot={1}
        totalDots={4}
      />

      <section className="wx-login-form-col wx-pu-form-col wx-login-form-col--compact">
        <div className="wx-login-glow" aria-hidden="true" />

        <motion.div
          className="wx-login-container wx-login-container--compact wx-pu-form-inner"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
        >
          <header className="wx-login-header wx-login-header--compact">
            <Link to="/" className="wx-login-brand">
              <BrandMonogram size={36} />
            </Link>
            <span className="wx-login-tagline">Parul University</span>

            <div className="wx-login-heading-group">
              <h2 className="wx-login-title">Join the campus closet</h2>
              <p className="wx-login-subtitle">Create your account with email OTP verification</p>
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
            </motion.div>
          )}

          <form onSubmit={handleSignup} className="wx-login-form wx-login-form--compact">
            <label className="wx-login-field wx-login-field--compact">
              <span className="wx-login-label">Full Name</span>
              <div className="wx-login-input-wrap wx-login-input-wrap--compact">
                <span className="wx-login-input-icon" aria-hidden="true">
                  <User size={16} strokeWidth={1.75} />
                </span>
                <input
                  type="text"
                  name="fullName"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Patel"
                  required
                  className="wx-login-input"
                />
              </div>
            </label>

            <label className="wx-login-field wx-login-field--compact">
              <span className="wx-login-label">Email Address</span>
              <div className="wx-login-input-wrap wx-login-input-wrap--compact">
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

            <div className="wx-login-field wx-login-field--compact">
              <label className="wx-login-field wx-login-field--compact">
                <span className="wx-login-label">Password</span>
                <div className="wx-login-input-wrap wx-login-input-wrap--compact">
                  <span className="wx-login-input-icon" aria-hidden="true">
                    <Lock size={16} strokeWidth={1.75} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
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

              <div className="wx-strength-bars" aria-label="Password strength">
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`wx-strength-segment ${idx < passwordStrength ? strengthClass : ''}`}
                  />
                ))}
              </div>
            </div>

            <label className="wx-login-field wx-login-field--compact">
              <span className="wx-login-label">Confirm Password</span>
              <div className="wx-login-input-wrap wx-login-input-wrap--compact">
                <span className="wx-login-input-icon" aria-hidden="true">
                  <Lock size={16} strokeWidth={1.75} />
                </span>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  className="wx-login-input"
                />
                <button
                  type="button"
                  className="wx-login-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                </button>
              </div>
            </label>

            <div className="wx-pu-otp-strip">
              <MailCheck size={16} color="#856834" strokeWidth={1.75} style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>A 6-digit OTP will verify your account for safe campus rentals.</span>
            </div>

            <button type="submit" className="wx-login-btn-primary" disabled={loading || googleLoading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" aria-hidden="true" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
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
              onClick={handleGoogleSignup}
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
              Already have an account?
              <Link to="/login" className="wx-login-signup-link">
                Sign in
              </Link>
            </p>
          </footer>
        </motion.div>

        <div className="wx-pu-disclaimer">
          Student-built marketplace for Parul University community.
        </div>
      </section>
    </main>
  );
}
