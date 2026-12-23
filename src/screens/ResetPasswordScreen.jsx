/**
 * Reset Password Screen
 * Luxury split-screen password creation adapted from Stitch ResetPassword.html.
 */
import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { updatePasswordWithOTP } from '../services/auth';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-forgot-hero.webp';
import './LoginScreen.css';

export default function ResetPasswordScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!state.email) {
      navigate('/forgot-password', { replace: true });
    }
  }, [state, navigate]);

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (!pass) return { score, label: '', color: '' };
    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score, label: 'Weak', color: '#B76E79' };
    if (score <= 4) return { score, label: 'Good', color: '#C9A96E' };
    return { score, label: 'Strong', color: '#4F7F5F' };
  };

  const strength = getPasswordStrength(password);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (strength.score < 5) {
      setError('Password must contain 8+ chars, uppercase, lowercase, number, and special character');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await updatePasswordWithOTP(state.email, password);
      await deleteDoc(doc(db, 'passwordResetOTP', state.email));
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="wx-login-page">
      <PuCampusHero
        image={heroImg}
        alt="Peaceful golden-hour Parul University campus walkway"
        headlineLead="Back to Campus Style"
        headlineItalic="in Seconds."
        subtitle="Set a strong new password to protect your verified Parul University account and rentals."
        activeDot={2}
        totalDots={4}
      />

      <section className="wx-login-form-col wx-pu-form-col">
        <div className="wx-login-glow" aria-hidden="true" />

        <motion.div
          className="wx-login-container wx-pu-form-inner"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          {isSuccess ? (
            <div className="wx-success-state">
              <div className="wx-success-circle">
                <CheckCircle2 size={34} strokeWidth={1.5} />
              </div>
              <h2 className="wx-login-title">Password Updated</h2>
              <p className="wx-login-subtitle">
                Your password has been updated. You can now sign in with your new credentials.
              </p>
              <button
                type="button"
                className="wx-login-btn-primary"
                onClick={() => navigate('/login', { replace: true })}
              >
                <span>Go to Sign In</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <>
              <header className="wx-login-header">
                <Link to="/" className="wx-login-brand">
                  <BrandMonogram size={40} stacked showTagline />
                </Link>
                <div className="wx-login-heading-group">
                  <h2 className="wx-login-title">Set new password</h2>
                  <p className="wx-login-subtitle">
                    Updating credentials for <strong style={{ color: 'var(--lx-obsidian)' }}>{state.email}</strong>
                  </p>
                </div>
              </header>

              {error && <div className="wx-login-error" role="alert">{error}</div>}

              <form onSubmit={handleUpdatePassword} className="wx-login-form">
                <div className="wx-login-field">
                  <label className="wx-login-field">
                    <span className="wx-login-label">New password</span>
                    <div className="wx-login-input-wrap">
                      <span className="wx-login-input-icon" aria-hidden="true">
                        <Lock size={16} strokeWidth={1.75} />
                      </span>
                      <input
                        type={showPassword ? 'text' : 'password'}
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
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </label>

                  {password.length > 0 && (
                    <>
                      <div className="wx-strength-bars wx-strength-bars--5">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className="wx-strength-segment"
                            style={{ backgroundColor: i < strength.score ? strength.color : undefined }}
                          />
                        ))}
                      </div>
                      <span className="wx-strength-label" style={{ color: strength.color }}>
                        {strength.label} — use 8+ characters, upper, lower, number &amp; symbol
                      </span>
                    </>
                  )}
                </div>

                <label className="wx-login-field">
                  <span className="wx-login-label">Confirm new password</span>
                  <div className="wx-login-input-wrap">
                    <span className="wx-login-input-icon" aria-hidden="true">
                      <Lock size={16} strokeWidth={1.75} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your new password"
                      required
                      className="wx-login-input"
                    />
                  </div>
                </label>

                <button type="submit" className="wx-login-btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={16} className="wx-login-spinner" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <span>Update Password</span>
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </>
                  )}
                </button>
              </form>

              <footer className="wx-auth-divider-footer wx-auth-divider-footer--row">
                <Link to="/forgot-password" className="wx-link-btn" style={{ color: 'var(--lx-muted-gray)' }}>
                  Resend OTP
                </Link>
                <Link to="/login" className="wx-link-btn">
                  Back to Sign In
                </Link>
              </footer>
            </>
          )}
        </motion.div>

        <div className="wx-pu-disclaimer">
          Student-built marketplace for Parul University community.
        </div>
      </section>
    </main>
  );
}
