/**
 * Forgot Password Screen — Parul University Campus Edition
 * Adapted from Stitch PUForgotPassword.html with existing Firestore/EmailJS OTP logic preserved.
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ShieldCheck, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { sendPasswordResetOTPEmail } from '../services/email';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-forgot-hero.webp';
import './LoginScreen.css';

export default function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('No account found with this email.');
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();
      const fullName = userData.name || 'User';

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'passwordResetOTP', email), {
        email,
        fullName,
        otp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false,
      });

      await sendPasswordResetOTPEmail(email, fullName, otp);

      navigate('/verify-reset-otp', {
        state: { email, fullName },
      });
    } catch (err) {
      console.error('Error in ForgotPassword:', err);
      setError('Unable to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="wx-login-page">
      <PuCampusHero
        image={heroImg}
        alt="Peaceful golden-hour Parul University campus walkway with students chatting"
        headlineLead="Back to Campus Style"
        headlineItalic="in Seconds."
        subtitle="Secure OTP recovery keeps your verified Parul University account and rentals protected."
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
          <header className="wx-login-header">
            <Link to="/" className="wx-login-brand">
              <BrandMonogram size={40} stacked />
            </Link>
            <span className="wx-login-tagline">Parul University</span>

            <div className="wx-login-heading-group">
              <h2 className="wx-login-title">Reset your password</h2>
              <p className="wx-login-subtitle">
                We&apos;ll send a 6-digit verification code to your registered email.
              </p>
            </div>
          </header>

          {error && <div className="wx-login-error" role="alert">{error}</div>}

          <form onSubmit={handleSendOTP} className="wx-login-form">
            <label className="wx-login-field">
              <span className="wx-login-label">Registered email address</span>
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

            <div className="wx-pu-otp-strip">
              <ShieldCheck size={16} color="#856834" strokeWidth={1.75} style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>OTP expires in 15 minutes and can be used once.</span>
            </div>

            <button type="submit" className="wx-login-btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" />
                  <span>Sending Code...</span>
                </>
              ) : (
                <>
                  <span>Send Reset Code</span>
                  <ArrowRight size={16} strokeWidth={1.75} />
                </>
              )}
            </button>
          </form>

          <footer className="wx-auth-divider-footer">
            <Link to="/login" className="wx-link-btn">
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </Link>
          </footer>
        </motion.div>

        <div className="wx-pu-disclaimer">
          Student-built marketplace for Parul University community.
        </div>
      </section>
    </main>
  );
}
