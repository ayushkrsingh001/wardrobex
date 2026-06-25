/**
 * WardrobeX — Main Application
 * Routes, providers, and layout composition.
 */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';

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

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<SplashScreen />} />
            <Route path="/onboarding" element={<OnboardingScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/signup" element={<SignupScreen />} />
            <Route path="/verify-email" element={<VerifyEmailScreen />} />
            <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
            <Route path="/verify-reset-otp" element={<VerifyResetOtpScreen />} />
            <Route path="/reset-password" element={<ResetPasswordScreen />} />

            {/* Protected Routes */}
            <Route path="/home" element={
              <ProtectedRoute>
                <AppLayout><HomeScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/explore" element={
              <ProtectedRoute>
                <AppLayout><ExploreScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/listing/new" element={
              <ProtectedRoute>
                <AppLayout><AddListingScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/listing/:id/edit" element={
              <ProtectedRoute>
                <AppLayout><AddListingScreen editMode={true} /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/listing/:id" element={
              <ProtectedRoute>
                <ProductDetailScreen />
              </ProtectedRoute>
            } />
            <Route path="/listing/:id/book" element={
              <ProtectedRoute>
                <BookingScreen />
              </ProtectedRoute>
            } />
            <Route path="/chat" element={
              <ProtectedRoute>
                <AppLayout><ChatListScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/chat/:chatId" element={
              <ProtectedRoute>
                <ChatScreen />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <AppLayout><ProfileScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <SettingsScreen />
              </ProtectedRoute>
            } />
            <Route path="/profile/:userId" element={
              <ProtectedRoute>
                <AppLayout><ProfileScreen /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <AppLayout><NotificationsScreen /></AppLayout>
              </ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
