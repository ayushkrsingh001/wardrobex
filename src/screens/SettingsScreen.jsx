import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, User, Bell, Moon, Shield, ShieldCheck, HelpCircle, LogOut, ChevronRight, Download } from 'lucide-react';
import { safeBack } from '../utils/nav';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { useTheme } from '../context/ThemeContext';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { InstallGuideSheet } from '../components/pwa/InstallUI';
import './SettingsScreen.css';

const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export default function SettingsScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userData } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isInstalled, isIOS, isInApp, inAppName, guideOpen, install, closeGuide } = useInstallPrompt();
  
  const [notifications, setNotifications] = useState(true);
  const isAdmin =
    Boolean(userData?.isAdmin) ||
    Boolean(user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="settings-screen page-container">
      <div className="settings-header">
        <button className="icon-btn" onClick={() => safeBack(navigate, location, '/profile')}>
          <ArrowLeft size={24} />
        </button>
        <h1>Settings</h1>
        <div style={{ width: 24 }} />
      </div>

      <div className="settings-content">
        <section className="settings-section">
          <h2>Account</h2>
          <div className="settings-item" onClick={() => navigate('/profile/edit')}>
            <div className="settings-item-left">
              <User size={20} className="settings-icon" />
              <span>Edit Profile</span>
            </div>
            <ChevronRight size={20} className="settings-arrow" />
          </div>
          <div className="settings-item" onClick={() => navigate('/verify-student')}>
            <div className="settings-item-left">
              <ShieldCheck size={20} className="settings-icon" />
              <span>Student ID Verification</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: userData?.verified ? 'var(--accent-gold-dark)' : 'var(--text-muted)', fontWeight: 500 }}>
                {userData?.verified ? 'Verified' : userData?.verificationStatus === 'pending' ? 'Pending' : 'Not Verified'}
              </span>
              <ChevronRight size={20} className="settings-arrow" />
            </div>
          </div>
          {isAdmin && (
            <div className="settings-item" onClick={() => navigate('/admin/verifications')}>
              <div className="settings-item-left">
                <Shield size={20} className="settings-icon" />
                <span>Admin: Review ID Requests</span>
              </div>
              <ChevronRight size={20} className="settings-arrow" />
            </div>
          )}
          <div className="settings-item" onClick={() => navigate('/reset-password')}>
            <div className="settings-item-left">
              <Shield size={20} className="settings-icon" />
              <span>Security & Password</span>
            </div>
            <ChevronRight size={20} className="settings-arrow" />
          </div>
        </section>

        <section className="settings-section">
          <h2>Preferences</h2>
          <div className="settings-item">
            <div className="settings-item-left">
              <Bell size={20} className="settings-icon" />
              <span>Push Notifications</span>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={notifications} 
                onChange={() => setNotifications(!notifications)} 
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <div className="settings-item">
            <div className="settings-item-left">
              <Moon size={20} className="settings-icon" />
              <span>Dark Mode</span>
            </div>
            <label className="toggle-switch" onClick={(e) => {
              e.preventDefault();
              toggleTheme(e);
            }}>
              <input
                type="checkbox"
                checked={theme === 'dark'}
                readOnly
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <h2>Support</h2>
          {!isInstalled && (
            <div
              className="settings-item"
              role="button"
              tabIndex={0}
              onClick={install}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  install();
                }
              }}
            >
              <div className="settings-item-left">
                <Download size={20} className="settings-icon" />
                <span>Install App</span>
              </div>
              <ChevronRight size={20} className="settings-arrow" />
            </div>
          )}
          <div className="settings-item">
            <div className="settings-item-left">
              <HelpCircle size={20} className="settings-icon" />
              <span>Help Center</span>
            </div>
            <ChevronRight size={20} className="settings-arrow" />
          </div>
        </section>

        <section className="settings-section">
          <button className="settings-logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Log Out</span>
          </button>
        </section>
      </div>

      <InstallGuideSheet
        open={guideOpen}
        onClose={closeGuide}
        isIOS={isIOS}
        isInApp={isInApp}
        inAppName={inAppName}
      />
    </div>
  );
}
