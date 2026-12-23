import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCheck, ChevronLeft, Trash2 } from 'lucide-react';
import { safeBack } from '../utils/nav';
import { useAuth } from '../context/AuthContext';
import { 
  subscribeToNotifications, 
  markNotificationRead, 
  markAllNotificationsRead,
  deleteNotification,
  deleteAllNotifications
} from '../services/notifications';
import { formatDate } from '../utils/formatters';
import './NotificationsScreen.css';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsubscribe = subscribeToNotifications(user.uid, (data) => {
      setNotifications(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleMarkAsRead = async (id) => {
    if (!user) return;
    await markNotificationRead(user.uid, id);
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await markAllNotificationsRead(user.uid);
  };

  const handleDeleteOne = async (id) => {
    if (!user) return;
    try {
      await deleteNotification(user.uid, id);
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleClearAll = async () => {
    if (!user) return;
    const confirmed = window.confirm('Are you sure you want to delete all notifications?');
    if (confirmed) {
      try {
        await deleteAllNotifications(user.uid);
      } catch (err) {
        console.error('Failed to clear notifications:', err);
      }
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    
    // Navigate based on type
    if (notification.type?.startsWith('booking_')) {
      navigate('/profile');
    } else if (notification.type?.startsWith('verification_')) {
      navigate('/verify-student');
    } else if (notification.listingId) {
      navigate(`/listing/${notification.listingId}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="notifications-screen">
      <div className="notifications-header page-container">
        <button className="notifications-back-btn" onClick={() => safeBack(navigate, location, '/home')}>
          <ChevronLeft size={24} />
        </button>
        <h1>Notifications {unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}</h1>
        
        <div className="header-actions">
          {unreadCount > 0 && (
            <button type="button" className="header-action-btn" onClick={handleMarkAllRead} title="Mark all as read">
              <CheckCheck size={16} />
              <span>Mark Read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button type="button" className="header-action-btn danger" onClick={handleClearAll} title="Clear all notifications">
              <Trash2 size={15} />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      <div className="notifications-body page-container">
        {loading ? (
          <div className="notifications-loading">
            <div className="skeleton" style={{ height: 80, borderRadius: 12, marginBottom: 12 }} />
            <div className="skeleton" style={{ height: 80, borderRadius: 12, marginBottom: 12 }} />
            <div className="skeleton" style={{ height: 80, borderRadius: 12 }} />
          </div>
        ) : notifications.length > 0 ? (
          <div className="notifications-list">
            <AnimatePresence>
              {notifications.map(notification => (
                <motion.div
                  key={notification.id}
                  className={`notification-card ${!notification.read ? 'unread' : ''}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    <Bell size={20} />
                  </div>
                  <div className="notification-content">
                    <h3 className="notification-title">{notification.title || 'Notification'}</h3>
                    <p className="notification-message">{notification.message}</p>
                    <span className="notification-time">
                      {notification.createdAt ? formatDate(notification.createdAt, 'relative') : 'Just now'}
                    </span>
                  </div>
                  <div className="notification-actions">
                    {!notification.read && (
                      <button
                        type="button"
                        className="mark-read-btn"
                        onClick={(e) => { e.stopPropagation(); handleMarkAsRead(notification.id); }}
                        aria-label="Mark as read"
                        title="Mark as read"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="delete-notif-btn"
                      onClick={(e) => { e.stopPropagation(); handleDeleteOne(notification.id); }}
                      aria-label="Delete notification"
                      title="Delete notification"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="empty-notifications">
            <div className="empty-icon">
              <Bell size={48} />
            </div>
            <h3>No notifications yet</h3>
            <p>We'll let you know when something important happens.</p>
          </div>
        )}
      </div>
    </div>
  );
}
