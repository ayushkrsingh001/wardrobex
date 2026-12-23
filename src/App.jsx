/**
 * WardrobeX — Main Application
 * Routes, providers, and layout composition.
 */
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PageTransition } from './utils/motion';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import OfflineBanner from './components/pwa/OfflineBanner';
import UpdateToast from './components/pwa/UpdateToast';

// Screens
import SplashScreen from './screens/SplashScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import VerifyEmailScreen from './screens/VerifyEmailScreen';
import HomeScreen from './screens/HomeScreen';
import ExploreScreen from './screens/ExploreScreen';
import AddListingScreen from './screens/AddListingScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import BookingScreen from './screens/BookingScreen';
import ChatListScreen from './screens/ChatListScreen';
import ChatScreen from './screens/ChatScreen';
import ProfileScreen from './screens/ProfileScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import StudentVerificationScreen from './screens/StudentVerificationScreen';
import AdminVerificationsScreen from './screens/AdminVerificationsScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import VerifyResetOtpScreen from './screens/VerifyResetOtpScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';
import SettingsScreen from './screens/SettingsScreen';

// Styles
import './theme/variables.css';
import './theme/global.css';
import './theme/animations.css';

/**
 * Protected Route wrapper — redirects to login if not authenticated.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
      }}>
        <div className="animate-pulse" style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.5rem',
          fontWeight: 200,
          color: 'var(--text-muted)',
        }}>
          Loading...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * App Layout with Navbar and BottomNav wrapping authenticated routes.
 */
function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <BottomNav />
    </>
  );
}

function LoginGate({ hasEntered, onEnter }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user && !hasEntered) {
    return <SplashScreen onEnter={onEnter} />;
  }
  return <LoginScreen />;
}

function AnimatedRoutes({ hasEnteredAtelier, onEnterAtelier }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Public Routes (Splash handles its own cinematic exit) */}
        <Route path="/" element={<SplashScreen onEnter={onEnterAtelier} />} />
        <Route path="/onboarding" element={<PageTransition><OnboardingScreen /></PageTransition>} />
        <Route
          path="/login"
          element={
            <LoginGate
              hasEntered={hasEnteredAtelier}
              onEnter={onEnterAtelier}
            />
          }
        />
        <Route path="/signup" element={<PageTransition><SignupScreen /></PageTransition>} />
        <Route path="/verify-email" element={<PageTransition><VerifyEmailScreen /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPasswordScreen /></PageTransition>} />
        <Route path="/verify-reset-otp" element={<PageTransition><VerifyResetOtpScreen /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPasswordScreen /></PageTransition>} />

        {/* Protected Routes */}
        <Route path="/home" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><HomeScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/explore" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ExploreScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/listing/new" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><AddListingScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/listing/:id/edit" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><AddListingScreen editMode={true} /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/listing/:id" element={
          <ProtectedRoute>
            <PageTransition><ProductDetailScreen /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/listing/:id/book" element={
          <ProtectedRoute>
            <PageTransition><BookingScreen /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/chat" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ChatListScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/chat/:chatId" element={
          <ProtectedRoute>
            <PageTransition><ChatScreen /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ProfileScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <PageTransition><SettingsScreen /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/verify-student" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><StudentVerificationScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <PageTransition><AdminVerificationsScreen initialSection="overview" /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/admin/verifications" element={
          <ProtectedRoute>
            <PageTransition><AdminVerificationsScreen initialSection="verifications" /></PageTransition>
          </ProtectedRoute>
        } />
        <Route path="/profile/edit" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><EditProfileScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/profile/:userId" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ProfileScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><NotificationsScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const [hasEnteredAtelier, setHasEnteredAtelier] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <OfflineBanner />
            <AnimatedRoutes
              hasEnteredAtelier={hasEnteredAtelier}
              onEnterAtelier={() => setHasEnteredAtelier(true)}
            />
            <UpdateToast />
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
