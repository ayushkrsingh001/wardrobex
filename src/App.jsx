/**
 * WardrobeX — Main Application
 * Routes, providers, and layout composition.
 */
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PageTransition } from './utils/motion';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import OfflineBanner from './components/pwa/OfflineBanner';
import UpdateToast from './components/pwa/UpdateToast';

// Lazy-loaded route screens for fast startup & smaller initial shell
const SplashScreen = lazy(() => import('./screens/SplashScreen'));
const OnboardingScreen = lazy(() => import('./screens/OnboardingScreen'));
const LoginScreen = lazy(() => import('./screens/LoginScreen'));
const SignupScreen = lazy(() => import('./screens/SignupScreen'));
const VerifyEmailScreen = lazy(() => import('./screens/VerifyEmailScreen'));
const HomeScreen = lazy(() => import('./screens/HomeScreen'));
const ExploreScreen = lazy(() => import('./screens/ExploreScreen'));
const AddListingScreen = lazy(() => import('./screens/AddListingScreen'));
const ProductDetailScreen = lazy(() => import('./screens/ProductDetailScreen'));
const BookingScreen = lazy(() => import('./screens/BookingScreen'));
const ChatListScreen = lazy(() => import('./screens/ChatListScreen'));
const ChatScreen = lazy(() => import('./screens/ChatScreen'));
const ProfileScreen = lazy(() => import('./screens/ProfileScreen'));
const EditProfileScreen = lazy(() => import('./screens/EditProfileScreen'));
const StudentVerificationScreen = lazy(() => import('./screens/StudentVerificationScreen'));
const AdminVerificationsScreen = lazy(() => import('./screens/AdminVerificationsScreen'));
const NotificationsScreen = lazy(() => import('./screens/NotificationsScreen'));
const ForgotPasswordScreen = lazy(() => import('./screens/ForgotPasswordScreen'));
const VerifyResetOtpScreen = lazy(() => import('./screens/VerifyResetOtpScreen'));
const ResetPasswordScreen = lazy(() => import('./screens/ResetPasswordScreen'));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen'));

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
      <div className="wx-full-loader">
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
function RouteFallback({ fullScreen = false }) {
  return (
    <div className={fullScreen ? 'wx-full-loader' : undefined} style={fullScreen ? undefined : { minHeight: '60dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="animate-pulse" style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.25rem',
        fontWeight: 200,
        color: 'var(--text-muted)',
      }}>
        Loading...
      </div>
    </div>
  );
}

/**
 * App Layout with Navbar and BottomNav wrapping authenticated routes.
 * Suspense lives inside so Navbar & BottomNav stay mounted without flicker.
 */
function AppLayout({ children }) {
  return (
    <div className="wx-app-layout has-bottom-nav">
      <Navbar />
      <Suspense fallback={<RouteFallback />}>
        {children}
      </Suspense>
      <BottomNav />
    </div>
  );
}

function SplashGate({ onEnter }) {
  const { user, loading } = useAuth();

  if (loading) return <RouteFallback fullScreen />;
  if (user) {
    return <Navigate to="/home" replace />;
  }
  return (
    <Suspense fallback={<RouteFallback fullScreen />}>
      <SplashScreen onEnter={onEnter} />
    </Suspense>
  );
}

function LoginGate({ hasEntered, onEnter }) {
  const { user, loading } = useAuth();

  if (loading) return <RouteFallback fullScreen />;
  if (user) {
    return <Navigate to="/home" replace />;
  }
  if (!hasEntered) {
    return (
      <Suspense fallback={<RouteFallback fullScreen />}>
        <SplashScreen onEnter={onEnter} />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<RouteFallback fullScreen />}>
      <LoginScreen />
    </Suspense>
  );
}

function AnimatedRoutes({ hasEnteredAtelier, onEnterAtelier }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const scrollPositionsRef = useRef(new Map());
  const prevKeyRef = useRef(location.key);

  useEffect(() => {
    const prevKey = prevKeyRef.current;
    scrollPositionsRef.current.set(prevKey, window.scrollY);
    prevKeyRef.current = location.key;

    if (navigationType === 'POP') {
      const saved = scrollPositionsRef.current.get(location.key) ?? 0;
      window.scrollTo({ top: saved, behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.key, navigationType]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Public Routes (Splash handles its own cinematic exit) */}
        <Route path="/" element={<SplashGate onEnter={onEnterAtelier} />} />
        <Route path="/onboarding" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><OnboardingScreen /></PageTransition></Suspense>} />
        <Route
          path="/login"
          element={
            <LoginGate
              hasEntered={hasEnteredAtelier}
              onEnter={onEnterAtelier}
            />
          }
        />
        <Route path="/signup" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><SignupScreen /></PageTransition></Suspense>} />
        <Route path="/verify-email" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><VerifyEmailScreen /></PageTransition></Suspense>} />
        <Route path="/forgot-password" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><ForgotPasswordScreen /></PageTransition></Suspense>} />
        <Route path="/verify-reset-otp" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><VerifyResetOtpScreen /></PageTransition></Suspense>} />
        <Route path="/reset-password" element={<Suspense fallback={<RouteFallback fullScreen />}><PageTransition><ResetPasswordScreen /></PageTransition></Suspense>} />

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
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><ProductDetailScreen /></PageTransition></Suspense>
          </ProtectedRoute>
        } />
        <Route path="/listing/:id/book" element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><BookingScreen /></PageTransition></Suspense>
          </ProtectedRoute>
        } />
        <Route path="/chat" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ChatListScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/chat/:chatId" element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><ChatScreen /></PageTransition></Suspense>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><ProfileScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><SettingsScreen /></PageTransition></Suspense>
          </ProtectedRoute>
        } />
        <Route path="/verify-student" element={
          <ProtectedRoute>
            <AppLayout><PageTransition><StudentVerificationScreen /></PageTransition></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><AdminVerificationsScreen initialSection="overview" /></PageTransition></Suspense>
          </ProtectedRoute>
        } />
        <Route path="/admin/verifications" element={
          <ProtectedRoute>
            <Suspense fallback={<RouteFallback fullScreen />}><PageTransition><AdminVerificationsScreen initialSection="verifications" /></PageTransition></Suspense>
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
  const [hasEnteredAtelier, setHasEnteredAtelier] = useState(() => {
    try {
      return window.sessionStorage.getItem('wx-entered-atelier') === '1';
    } catch {
      return false;
    }
  });

  const handleEnterAtelier = () => {
    try {
      window.sessionStorage.setItem('wx-entered-atelier', '1');
    } catch {
      // ignore storage errors
    }
    setHasEnteredAtelier(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <OfflineBanner />
            <AnimatedRoutes
              hasEnteredAtelier={hasEnteredAtelier}
              onEnterAtelier={handleEnterAtelier}
            />
            <UpdateToast />
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
