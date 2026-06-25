import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { signUp } from '../services/auth';
import { sendOTPEmail } from '../services/email';
import { addWelcomeNotification } from '../services/notifications';
import Button from '../components/common/Button';
import './VerifyEmailScreen.css';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds
const MAX_ATTEMPTS = 5;

export default function VerifyEmailScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [activeInput, setActiveInput] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(RESEND_COOLDOWN);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);

  // Redirect if no state (direct navigation)
  useEffect(() => {
    if (!state?.email || !state?.password || !state?.fullName) {
      navigate('/signup', { replace: true });
    }
  }, [state, navigate]);

  // Countdown timer for Resend button
  useEffect(() => {
    if (timeLeft > 0 && !isSuccess) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, isSuccess]);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Allow only the last character entered
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < OTP_LENGTH - 1) {
      setActiveInput(index + 1);
      inputRefs.current[index + 1].focus();
    }

    // Auto submit if all digits entered
    if (value && index === OTP_LENGTH - 1 && newOtp.every((digit) => digit !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      setActiveInput(index - 1);
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, OTP_LENGTH).split('');
    if (pastedData.some((char) => isNaN(char))) return;

    const newOtp = [...otp];
    pastedData.forEach((char, index) => {
      newOtp[index] = char;
    });
    setOtp(newOtp);

    if (pastedData.length === OTP_LENGTH) {
      inputRefs.current[OTP_LENGTH - 1].focus();
      setActiveInput(OTP_LENGTH - 1);
      handleVerify(newOtp.join(''));
    } else {
      inputRefs.current[pastedData.length]?.focus();
      setActiveInput(pastedData.length);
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
        verified: false
      });

      await sendOTPEmail(state.email, state.fullName, newOtp);
      setTimeLeft(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0].focus();
      setActiveInput(0);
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

      // Check expiration
      if (data.expiresAt.toDate() < new Date()) {
        setError('OTP has expired. Generating a new one...');
        await generateAndSendNewOTP();
        return;
      }

      // Check attempts
      if (data.attempts >= MAX_ATTEMPTS) {
        setError('Too many incorrect attempts. Generating a new OTP...');
        await generateAndSendNewOTP();
        return;
      }

      // Validate OTP
      if (data.otp !== otpValue) {
        const newAttempts = data.attempts + 1;
        await updateDoc(otpDocRef, { attempts: newAttempts });
        
        if (newAttempts >= MAX_ATTEMPTS) {
          setError('Too many incorrect attempts. Generating a new OTP...');
          await generateAndSendNewOTP();
        } else {
          setError(`Invalid OTP. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`);
          setOtp(Array(OTP_LENGTH).fill(''));
          inputRefs.current[0].focus();
        }
        return;
      }

      await updateDoc(otpDocRef, { verified: true });

      // Create Firebase Auth account and User Document (this automatically logs the user in)
      const user = await signUp(state.email, state.password, state.fullName);

      // Create welcome notification
      await addWelcomeNotification(user.uid);

      // Delete OTP document
      await deleteDoc(otpDocRef);

      // Success
      setIsSuccess(true);

      // Navigate to Home directly after a very short delay for the success animation
      setTimeout(() => {
        navigate('/home', { replace: true });
      }, 1000);

    } catch (err) {
      console.error(err);
      setError('An error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  if (!state) return null;

  return (
    <div className="verify-email-screen">
      <motion.div
        className="verify-card"
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence mode="wait">
          {!isSuccess ? (
            <motion.div
              key="verify-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div className="verify-illustration">
                <div className="icon-wrapper">
                  <Mail size={40} />
                </div>
              </div>

              <h1 className="verify-title">Verify your email</h1>
              <p className="verify-subtitle">
                We've sent a 6-digit verification code to <br />
                <span className="verify-email-text">{state.email}</span>
              </p>

              {error && (
                <motion.div
                  className="verify-error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AlertCircle size={16} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />
                  {error}
                </motion.div>
              )}

              <div className="otp-input-container">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    onFocus={() => setActiveInput(index)}
                    className={`otp-box ${error ? 'error' : ''}`}
                    disabled={loading}
                  />
                ))}
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => handleVerify()}
                loading={loading}
                disabled={otp.some(d => d === '')}
              >
                Verify Email
              </Button>

              <div className="resend-container">
                <p className="resend-text">Didn't receive the code?</p>
                <button
                  className="resend-button"
                  onClick={generateAndSendNewOTP}
                  disabled={timeLeft > 0 || resending || loading}
                >
                  {resending ? 'Sending OTP...' : timeLeft > 0 ? `Resend code in ${timeLeft}s` : 'Resend OTP'}
                </button>
              </div>

              <button className="change-email-btn" onClick={() => navigate('/signup')}>
                Change email address
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="success-view"
              className="success-container"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: 'spring', bounce: 0.5 }}
            >
              <div className="success-icon-wrapper">
                <CheckCircle size={50} />
              </div>
              <h2 className="success-title">Email Verified!</h2>
              <p className="success-subtitle">Welcome to WardrobeX, {state.fullName.split(' ')[0]}.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
