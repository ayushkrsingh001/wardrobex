import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Bell, Moon, Shield, HelpCircle, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { useTheme } from '../context/ThemeContext';
import './SettingsScreen.css';

export default function SettingsScreen() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [notifications, setNotifications] = useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="settings-screen page-container">
      <div className="settings-header">
        <button className="icon-btn" onClick={() => navigate(-1)}>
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
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={theme === 'dark'} 
                onChange={toggleTheme} 
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <h2>Support</h2>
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
    </div>
  );
}
