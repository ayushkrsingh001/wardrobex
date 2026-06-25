import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { updatePasswordWithOTP } from '../services/auth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import logoImg from '../assets/logo.svg';
import './ResetPasswordScreen.css';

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

  // Redirect if accessed directly without email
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

    if (score <= 2) return { score, label: 'Weak', color: '#ef4444' };
    if (score <= 4) return { score, label: 'Good', color: '#eab308' };
    return { score, label: 'Strong', color: '#22c55e' };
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
      // Simulate/Perform Firebase password update
      await updatePasswordWithOTP(state.email, password);

      // Clean up the OTP document
      await deleteDoc(doc(db, 'passwordResetOTP', state.email));

      // Show success screen
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="auth-screen">
        <div className="success-container">
          <motion.div
            className="success-content"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="success-icon-wrapper">
              <CheckCircle size={64} className="success-icon" />
            </div>
            <h2>Password Updated Successfully</h2>
            <p>Your password has been changed. Please login using your new password.</p>
            <Button variant="primary" size="lg" onClick={() => navigate('/login', { replace: true })}>
              Go To Login
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-screen">
      <div className="auth-split-image">
        <img src="https://images.unsplash.com/photo-1550614000-4b95d466f20d?q=80&w=2070" alt="Secure Fashion" />
        <div className="auth-image-overlay">
          <div className="overlay-content">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2>Secure Your Account.</h2>
              <p>Create a strong password to protect your WardrobeX profile.</p>
            </motion.div>
          </div>
        </div>
      </div>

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
            <h1 className="auth-title">Create New Password</h1>
            <p className="auth-subtitle">Enter your new secure password below</p>
          </div>

          {error && (
            <motion.div
              className="auth-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleUpdatePassword} className="auth-form">
            <div className="password-wrapper">
              <Input
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock size={18} />}
                placeholder="Min 8 characters"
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

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div className="password-strength">
                <div className="strength-bars">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className="strength-bar"
                      style={{ 
                        backgroundColor: i < strength.score ? strength.color : 'var(--border-color)' 
                      }}
                    />
                  ))}
                </div>
                <span className="strength-label" style={{ color: strength.color }}>
                  {strength.label}
                </span>
              </div>
            )}

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<Lock size={18} />}
              placeholder="Repeat password"
              required
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {loading ? 'Updating Password...' : 'Update Password'}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
