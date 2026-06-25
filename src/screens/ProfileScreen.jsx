/**
 * Profile Screen
 * User's own profile with stats, tabs for listings/bookings/wishlist.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Edit3, Star, Package, Heart, Calendar, LogOut, Shield, MapPin, Clock, Inbox } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { getUserListings } from '../services/listings';
import { getUserBookings } from '../services/bookings';
import { getUserWishlist } from '../services/wishlist';
import { getListingById } from '../services/listings';
import ListingCard from '../components/listing/ListingCard';
import Button from '../components/common/Button';
import RequestsTab from '../components/profile/RequestsTab';
import './ProfileScreen.css';

export default function ProfileScreen() {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadProfileData();
  }, [user, activeTab]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'listings') {
        const data = await getUserListings(user.uid);
        setListings(data);
      } else if (activeTab === 'bookings') {
        const data = await getUserBookings(user.uid, 'renter');
        setBookings(data);
      } else if (activeTab === 'wishlist') {
        const wishlist = await getUserWishlist(user.uid);
        const items = await Promise.all(
          wishlist.map(async (w) => {
            const listing = await getListingById(w.listingId);
            return listing;
          })
        );
        setWishlistItems(items.filter(Boolean));
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (!userData) return null;

  const tabs = [
    { id: 'listings', label: 'Listings', icon: Package },
    { id: 'requests', label: 'Requests', icon: Inbox },
    { id: 'bookings', label: 'Rentals', icon: Calendar },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="profile-screen">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-header-bg" />
        <div className="profile-header-content page-container">
          <div className="profile-actions-row">
            <button className="profile-action-btn" onClick={() => navigate('/settings')}>
              <Settings size={20} />
            </button>
            <button className="profile-action-btn" onClick={handleLogout}>
              <LogOut size={20} />
            </button>
          </div>

          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {userData.photo ? (
                <img src={userData.photo} alt={userData.name} />
              ) : (
                <span className="avatar-letter">{(userData.name || '?')[0].toUpperCase()}</span>
              )}
              <button className="avatar-edit-btn" onClick={() => navigate('/profile/edit')}>
                <Edit3 size={14} />
              </button>
            </div>
            <h1 className="profile-name">
              {userData.name}
              {userData.verified && <Shield size={18} className="verified-icon" />}
            </h1>
            {userData.bio && <p className="profile-bio">{userData.bio}</p>}
            <div className="profile-meta">
              {userData.location && <span><MapPin size={14} /> {userData.location}</span>}
              {userData.responseTime && <span><Clock size={14} /> {userData.responseTime}</span>}
            </div>
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-value">{userData.totalListings || listings.length || 0}</span>
              <span className="stat-label">Listings</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{userData.completedRentals || 0}</span>
              <span className="stat-label">Rentals</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{userData.rating || '0.0'}</span>
              <span className="stat-label">Rating</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{userData.followers || 0}</span>
              <span className="stat-label">Followers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs page-container">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="profile-content page-container">
        {loading ? (
          <div className="grid-3">
            {[...Array(3)].map((_, i) => (
              <div key={i}>
                <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius-lg)' }} />
              </div>
            ))}
          </div>
        ) : activeTab === 'listings' ? (
          listings.length > 0 ? (
            <div className="grid-3">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="empty-section">
              <Package size={48} strokeWidth={1} style={{ color: 'var(--text-light)', marginBottom: 16 }} />
              <h3>No listings yet</h3>
              <p>Start listing your wardrobe to earn</p>
              <Button variant="primary" size="sm" onClick={() => navigate('/listing/new')} style={{ marginTop: 16 }}>
                Create Listing
              </Button>
            </div>
          )
        ) : activeTab === 'requests' ? (
          <RequestsTab userId={user.uid} />
        ) : activeTab === 'bookings' ? (
          bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(b => (
                <div key={b.id} className="booking-item">
                  <div className="booking-status-dot" data-status={b.status} />
                  <div className="booking-info">
                    <p className="booking-title">Booking #{b.id.slice(0, 6)}</p>
                    <p className="booking-meta">Status: {b.status} · ₹{b.totalAmount || b.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-section">
              <Calendar size={48} strokeWidth={1} style={{ color: 'var(--text-light)', marginBottom: 16 }} />
              <h3>No rentals yet</h3>
              <p>Browse listings and start renting</p>
            </div>
          )
        ) : (
          wishlistItems.length > 0 ? (
            <div className="grid-3">
              {wishlistItems.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="empty-section">
              <Heart size={48} strokeWidth={1} style={{ color: 'var(--text-light)', marginBottom: 16 }} />
              <h3>No saved items</h3>
              <p>Heart items to save them here</p>
            </div>
          )
        )}
      </div>

      <div style={{ height: 'calc(var(--bottom-nav-height) + var(--space-xl))' }} />
    </div>
  );
}
