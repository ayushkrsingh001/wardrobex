/**
 * Verify Reset OTP Screen
 * Luxury split-screen password reset OTP verification matching Stitch VerifyEmail & ResetPassword screens.
 */
import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Clock, ShieldCheck, Loader2 } from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { sendPasswordResetOTPEmail } from '../services/email';
import BrandMonogram from '../components/common/BrandMonogram';
import PuCampusHero from '../components/auth/PuCampusHero';
import heroImg from '../assets/pu/pu-verify-hero.webp';
import './LoginScreen.css';

export default function VerifyResetOtpScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [resending, setResending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!state.email) {
      navigate('/forgot-password', { replace: true });
    }
  }, [state, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleChange = (element, index) => {
    const val = element.value.replace(/[^0-9]/g, '');
    setOtp(otp.map((d, idx) => (idx === index ? val.slice(-1) : d)));
    if (val && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6).split('');
    if (!pastedData.length) return;
    const newOtp = [...otp];
    pastedData.forEach((char, idx) => {
      if (idx < 6) newOtp[idx] = char;
    });
    setOtp(newOtp);
    const focusIndex = Math.min(pastedData.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const generateAndSendNewOTP = async () => {
    if (timeLeft > 0 || resending) return;
    setResending(true);
    setError('');
    try {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'passwordResetOTP', state.email), {
        email: state.email,
        fullName: state.fullName,
        otp: newOtp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false,
      });

      await sendPasswordResetOTPEmail(state.email, state.fullName, newOtp);
      setTimeLeft(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      console.error(err);
      setError('Unable to send verification email. Please try again.');
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    if (otp.join('').length === 6) {
      handleVerify();
    }
  }, [otp]);

  const handleVerify = async () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length !== 6) return;

    setLoading(true);
    setError('');
    try {
      const otpDocRef = doc(db, 'passwordResetOTP', state.email);
      const otpDoc = await getDoc(otpDocRef);

      if (!otpDoc.exists()) {
        setError('Verification session expired. Please request a new OTP.');
        setLoading(false);
        return;
      }

      const data = otpDoc.data();
      if (data.attempts >= 5) {
        setError('Too many failed attempts. Please request a new OTP.');
        setLoading(false);
        return;
      }

      if (data.expiresAt.toDate() < new Date()) {
        setError('OTP expired. Please request a new one.');
        setLoading(false);
        return;
      }

      if (data.otp !== enteredOtp) {
        await updateDoc(otpDocRef, { attempts: data.attempts + 1 });
        setError('Invalid OTP code. Please try again.');
        setLoading(false);
        return;
      }

      await updateDoc(otpDocRef, { verified: true });
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/reset-password', { replace: true, state: { email: state.email } });
      }, 900);
    } catch (err) {
      console.error(err);
      setError('An error occurred during verification.');
      setLoading(false);
    }
  };

  const formattedTime = `00:${String(timeLeft).padStart(2, '0')}`;

  return (
    <main className="wx-login-page">
      <PuCampusHero
        image={heroImg}
        alt="Neatly styled campus blazers and embroidered ethnic drapes ready for Parul University events"
        headlineLead="Verified PU"
        headlineItalic="Community."
        subtitle="Confirm the 6-digit code sent to your inbox to reset your Parul University account password."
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
          {isSuccess ? (
            <div className="wx-success-state">
              <div className="wx-success-circle">
                <ShieldCheck size={32} strokeWidth={1.5} />
              </div>
              <h2 className="wx-login-title">Verification Successful</h2>
              <p className="wx-login-subtitle">Redirecting you to create a new password...</p>
            </div>
          ) : (
            <>
              <header className="wx-login-header">
                <Link to="/" className="wx-login-brand">
                  <BrandMonogram size={40} stacked showTagline />
                </Link>
                <div className="wx-login-heading-group">
                  <h2 className="wx-login-title">Check your email</h2>
                  <p className="wx-login-subtitle">
                    We sent a password reset code to <strong style={{ color: 'var(--lx-obsidian)' }}>{state.email}</strong>
                  </p>
                </div>
              </header>

              {error && <div className="wx-login-error" role="alert">{error}</div>}

              <form
                className="wx-login-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerify();
                }}
              >
                <div className="wx-login-field">
                  <span className="wx-login-label" style={{ textAlign: 'center' }}>6-Digit Reset Code</span>
                  <div className="wx-otp-grid" onPaste={handlePaste}>
                    {otp.map((data, index) => (
                      <input
                        key={index}
                        className={`wx-otp-box ${error ? 'is-error' : ''}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        placeholder="•"
                        value={data}
                        onChange={(e) => handleChange(e.target, index)}
                        onFocus={(e) => e.target.select()}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        ref={(el) => (inputRefs.current[index] = el)}
                        disabled={loading}
                        autoFocus={index === 0}
                      />
                    ))}
                  </div>
                </div>

                <div className="wx-info-box wx-info-box--center">
                  <span className="wx-info-box-left">
                    <Clock size={15} color="#856834" strokeWidth={1.75} />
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
                  disabled={otp.join('').length !== 6 || loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="wx-login-spinner" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify Code</span>
                      <ArrowRight size={16} strokeWidth={1.75} />
                    </>
                  )}
                </button>
              </form>

              <footer className="wx-auth-divider-footer">
                <Link to="/forgot-password" className="wx-link-btn" style={{ color: 'var(--lx-muted-gray)' }}>
                  <ArrowLeft size={14} />
                  <span>Change email address</span>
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
