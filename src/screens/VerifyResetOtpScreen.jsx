import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, MailWarning } from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { sendPasswordResetOTPEmail } from '../services/email';
import './VerifyResetOtpScreen.css';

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

  // Redirect if accessed directly without email
  useEffect(() => {
    if (!state.email) {
      navigate('/forgot-password', { replace: true });
    }
  }, [state, navigate]);

  // Resend Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.value !== '') {
      if (index < 5 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6).split('');
    if (pastedData.some(char => isNaN(char))) return;

    const newOtp = [...otp];
    pastedData.forEach((char, index) => {
      if (index < 6) newOtp[index] = char;
    });
    setOtp(newOtp);

    // Focus appropriate input after paste
    const focusIndex = Math.min(pastedData.length, 5);
    if (inputRefs.current[focusIndex]) {
      inputRefs.current[focusIndex].focus();
    }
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
        verified: false
      });

      await sendPasswordResetOTPEmail(state.email, state.fullName, newOtp);
      setTimeLeft(60);
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();

    } catch (err) {
      console.error(err);
      setError('Unable to send verification email. Please try again.');
    } finally {
      setResending(false);
    }
  };

  // Auto-verify when 6 digits are entered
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

      // Check max attempts
      if (data.attempts >= 5) {
        setError('Too many failed attempts. Please request a new OTP.');
        setLoading(false);
        return;
      }

      // Check expiration
      if (data.expiresAt.toDate() < new Date()) {
        setError('OTP expired. Please request a new one.');
        setLoading(false);
        return;
      }

      // Check validity
      if (data.otp !== enteredOtp) {
        await updateDoc(otpDocRef, { attempts: data.attempts + 1 });
        setError('Invalid OTP code. Please try again.');
        setLoading(false);
        return;
      }

      // Success
      await updateDoc(otpDocRef, { verified: true });
      setIsSuccess(true);

      // Navigate to Reset Password Screen after animation
      setTimeout(() => {
        navigate('/reset-password', { 
          replace: true,
          state: { email: state.email }
        });
      }, 1000);

    } catch (err) {
      console.error(err);
      setError('An error occurred during verification.');
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="verify-screen success-state">
        <motion.div 
          className="success-card"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <div className="success-icon-wrapper">
            <ShieldCheck size={48} className="success-icon" />
          </div>
          <h2>Verification Successful</h2>
          <p>Redirecting you to create a new password...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="verify-screen">
      <div className="verify-container">
        <Link to="/forgot-password" className="verify-back">
          <ArrowLeft size={20} />
        </Link>
        
        <div className="verify-header">
          <div className="verify-icon-container">
            <MailWarning size={32} />
          </div>
          <h1>Check your email</h1>
          <p>We sent a password reset code to<br/><strong>{state.email}</strong></p>
        </div>

        {error && (
          <motion.div className="verify-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            {error}
          </motion.div>
        )}

        <div className="otp-container" onPaste={handlePaste}>
          {otp.map((data, index) => (
            <input
              className="otp-input"
              type="text"
              name="otp"
              maxLength="1"
              key={index}
              value={data}
              onChange={e => handleChange(e.target, index)}
              onFocus={e => e.target.select()}
              onKeyDown={e => handleKeyDown(e, index)}
              ref={el => inputRefs.current[index] = el}
              disabled={loading || isSuccess}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <button 
          className="verify-button" 
          onClick={handleVerify}
          disabled={otp.join('').length !== 6 || loading || isSuccess}
        >
          {loading ? 'Verifying...' : 'Verify Code'}
        </button>

        <div className="verify-footer">
          <p>Didn't receive the email?</p>
          <button 
            className="resend-button" 
            onClick={generateAndSendNewOTP}
            disabled={timeLeft > 0 || resending || loading}
          >
            {resending ? 'Sending OTP...' : timeLeft > 0 ? `Resend code in ${timeLeft}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}
