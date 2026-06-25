/**
 * Login Screen
 * Minimal elegant login with email/password and Google sign-in.
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { getDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { login, loginWithGoogle, sendPasswordReset } from '../services/auth';
import { sendOTPEmail } from '../services/email';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import logoImg from '../assets/logo.svg';
import './AuthScreen.css';

export default function LoginScreen() {
  const navigate = useNavigate();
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
      // Check if unverified user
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
        verified: false
      });

      await sendOTPEmail(unverifiedUser.email, unverifiedUser.fullName, otp);

      navigate('/verify-email', {
        state: { 
          email: unverifiedUser.email, 
          fullName: unverifiedUser.fullName, 
          password: unverifiedUser.password 
        }
      });
    } catch (err) {
      setError('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      navigate('/home', { replace: true });
    } catch (err) {
      setError('Google sign-in failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  return (
    <div className="auth-screen">
      {/* Desktop Image Section */}
      <div className="auth-split-image">
        <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070" alt="Luxury Fashion" />
        <div className="auth-image-overlay">
          <div className="overlay-content">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2>Curated Fashion.</h2>
              <p>Rent designer outfits for a fraction of the retail price. Elevate your wardrobe effortlessly.</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="auth-form-section">
        <div className="auth-bg-pattern" />

        <motion.div
          className="auth-container"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <img src={logoImg} alt="WardrobeX Logo" className="logo-image" />
          </Link>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to continue exploring fashion</p>
        </div>

        {error && (
          <motion.div
            className="auth-error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {error}
            {unverifiedUser && (
              <button 
                type="button" 
                onClick={handleResendVerification} 
                style={{
                  display: 'block', 
                  marginTop: '0.75rem', 
                  background: 'none', 
                  border: 'none', 
                  color: 'inherit', 
                  textDecoration: 'underline', 
                  cursor: 'pointer',
                  fontWeight: '600',
                  padding: 0
                }}
              >
                Resend Verification OTP
              </button>
            )}
          </motion.div>
        )}



        <form onSubmit={handleLogin} className="auth-form">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={18} />}
            placeholder="you@example.com"
            required
          />

          <div className="password-wrapper">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock size={18} />}
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="button" className="forgot-password" onClick={handleForgotPassword}>
            Forgot password?
          </button>

          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Sign In
          </Button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          onClick={handleGoogleLogin}
          loading={googleLoading}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          }
        >
          Continue with Google
        </Button>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/signup" className="auth-link">Create one</Link>
        </p>
      </motion.div>
      </div>
    </div>
  );
}
