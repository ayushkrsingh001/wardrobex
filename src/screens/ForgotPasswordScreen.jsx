import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft } from 'lucide-react';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { sendPasswordResetOTPEmail } from '../services/email';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import logoImg from '../assets/logo.svg';
import './ForgotPasswordScreen.css';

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
      // Check if email exists in users collection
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

      // Generate a random 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store the OTP in Firestore passwordResetOTP collection
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      await setDoc(doc(db, 'passwordResetOTP', email), {
        email,
        fullName,
        otp,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
        verified: false
      });

      // Send the OTP email using EmailJS specifically for password reset
      await sendPasswordResetOTPEmail(email, fullName, otp);

      // Navigate to OTP Verification Screen
      navigate('/verify-reset-otp', {
        state: { email, fullName }
      });

    } catch (err) {
      console.error('Error in ForgotPassword:', err);
      setError('Unable to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-split-image">
        <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071" alt="Fashion Silhouette" />
        <div className="auth-image-overlay">
          <div className="overlay-content">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2>Lost Your Key?</h2>
              <p>We'll help you get back to your dream wardrobe in no time.</p>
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
            <h1 className="auth-title">Reset Password</h1>
            <p className="auth-subtitle">Enter your email to receive a secure reset code</p>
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

          <form onSubmit={handleSendOTP} className="auth-form">
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={18} />}
              placeholder="you@example.com"
              required
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Send OTP
            </Button>
          </form>

          <Link to="/login" className="back-to-login">
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
