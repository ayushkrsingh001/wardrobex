/**
 * Verify Email Screen — Parul University Campus Edition
 * Adapted from Stitch PUVerifyOTP.html with existing OTP/Firebase logic preserved.
 */
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { signUp } from '../services/auth';
import { sendOTPEmail } from '../services/email';
import { addWelcomeNotification } from '../services/notifications';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-verify-hero.webp';
import './LoginScreen.css';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60;
const MAX_ATTEMPTS = 5;

export default function VerifyEmailScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(RESEND_COOLDOWN);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!state?.email || !state?.password || !state?.fullName) {
      navigate('/signup', { replace: true });
    }
  }, [state, navigate]);

  useEffect(() => {
    if (timeLeft > 0 && !isSuccess) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, isSuccess]);

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (value && index === OTP_LENGTH - 1 && newOtp.every((d) => d !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, OTP_LENGTH).split('');
    if (!pastedData.length) return;

    const newOtp = [...otp];
    pastedData.forEach((char, idx) => {
      newOtp[idx] = char;
    });
    setOtp(newOtp);

    if (pastedData.length === OTP_LENGTH) {
      inputRefs.current[OTP_LENGTH - 1]?.focus();
      handleVerify(newOtp.join(''));
    } else {
      inputRefs.current[pastedData.length]?.focus();
    }
  };

  const generateAndSendNewOTP = async () => {
    setResending(true);
    setError('');
    try {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'emailVerification', state.email), {
        email: state.email,
        otp: newOtp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false,
      });

      await sendOTPEmail(state.email, state.fullName, newOtp);
      setTimeLeft(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch (err) {
      console.error(err);
      setError('Failed to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (otpValue = otp.join('')) => {
    if (otpValue.length !== OTP_LENGTH) return;
    setLoading(true);
    setError('');

    try {
      const otpDocRef = doc(db, 'emailVerification', state.email);
      const otpDoc = await getDoc(otpDocRef);

      if (!otpDoc.exists()) {
        setError('No active verification session. Please sign up again.');
        return;
      }

      const data = otpDoc.data();

      if (data.expiresAt.toDate() < new Date()) {
        setError('OTP has expired. Generating a new one...');
        await generateAndSendNewOTP();
        return;
      }

      if (data.attempts >= MAX_ATTEMPTS) {
        setError('Too many incorrect attempts. Generating a new OTP...');
        await generateAndSendNewOTP();
        return;
      }

      if (data.otp !== otpValue) {
        const newAttempts = data.attempts + 1;
        await updateDoc(otpDocRef, { attempts: newAttempts });

        if (newAttempts >= MAX_ATTEMPTS) {
          setError('Too many incorrect attempts. Generating a new OTP...');
          await generateAndSendNewOTP();
        } else {
          setError(`Invalid OTP. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`);
          setOtp(Array(OTP_LENGTH).fill(''));
          inputRefs.current[0]?.focus();
        }
        return;
      }

      await updateDoc(otpDocRef, { verified: true });
      const user = await signUp(state.email, state.password, state.fullName);
      await addWelcomeNotification(user.uid).catch((e) => console.warn('Welcome notification skipped:', e));
      await deleteDoc(otpDocRef).catch((e) => console.warn('OTP cleanup skipped:', e));

      setIsSuccess(true);
      setTimeout(() => navigate('/home', { replace: true }), 1000);
    } catch (err) {
      console.error(err);
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Please sign in instead.');
      } else if (code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.');
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(err?.message || 'An error occurred during verification.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!state) return null;

  const formattedTime = `00:${String(timeLeft).padStart(2, '0')}`;

  return (
    <main className="wx-login-page">
      <PuCampusHero
        image={heroImg}
        alt="Neatly styled campus blazers and embroidered ethnic drapes ready for Parul University events"
        headlineLead="Verified PU"
        headlineItalic="Community."
        subtitle="One quick email verification ensures every renter and lender is a real, trusted campus member."
        activeDot={3}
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
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <motion.div
                key="verify-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}
              >
                <header className="wx-login-header">
                  <Link to="/" className="wx-login-brand">
                    <BrandMonogram size={40} stacked />
                  </Link>
                  <span className="wx-login-tagline">Parul University</span>

                  <div className="wx-login-heading-group">
                    <h2 className="wx-login-title">Check your inbox</h2>
                    <p className="wx-login-subtitle">
                      Enter the 6-digit code sent to <strong style={{ color: 'var(--lx-obsidian)' }}>{state.email}</strong>
                    </p>
                  </div>
                </header>

                {error && (
                  <div className="wx-login-error" role="alert">
                    <AlertCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />
                    {error}
                  </div>
                )}

                <form
                  className="wx-login-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerify();
                  }}
                >
                  <div className="wx-login-field">
                    <span className="wx-login-label" style={{ textAlign: 'center' }}>
                      6-Digit Campus Verification Code
                    </span>
                    <div className="wx-otp-grid" onPaste={handlePaste} role="group" aria-label="One-time verification code">
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => (inputRefs.current[index] = el)}
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          placeholder="•"
                          onChange={(e) => handleChange(e, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          className={`wx-otp-box ${error ? 'is-error' : ''}`}
                          disabled={loading}
                          aria-label={`Digit ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="wx-info-box wx-info-box--center">
                    <span className="wx-info-box-left">
                      <Clock size={15} color="#856834" strokeWidth={1.75} aria-hidden="true" />
                      <span>{resending ? 'Sending OTP...' : timeLeft > 0 ? `Resend code in ${formattedTime}` : 'Ready to resend'}</span>
                    </span>
                    <button
                      type="button"
                      className="wx-link-btn"
                      onClick={generateAndSendNewOTP}
                      disabled={timeLeft > 0 || resending || loading}
                    >
                      Resend OTP
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="wx-login-btn-primary"
                    disabled={loading || otp.some((d) => d === '')}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="wx-login-spinner" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify &amp; Enter Campus</span>
                        <ArrowRight size={16} strokeWidth={1.75} />
                      </>
                    )}
                  </button>
                </form>

                <footer className="wx-auth-divider-footer">
                  <p className="wx-login-footer-text">
                    Wrong email?
                    <button type="button" className="wx-link-btn" style={{ marginLeft: 4 }} onClick={() => navigate('/signup')}>
                      Change address
                    </button>
                  </p>
                </footer>
              </motion.div>
            ) : (
              <motion.div
                key="success-view"
                className="wx-success-state"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="wx-success-circle">
                  <CheckCircle2 size={32} strokeWidth={1.5} />
                </div>
                <h2 className="wx-login-title">Campus Email Verified</h2>
                <p className="wx-login-subtitle">Welcome to WardrobeX Parul University, {state.fullName.split(' ')[0]}.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="wx-pu-disclaimer">
          Student-built marketplace for Parul University community.
        </div>
      </section>
    </main>
  );
}
