/**
 * Profile Screen
 * Parul University student profile & rentals dashboard with real Trust Tiers,
 * Handover PIN + Before/After Photos, Two-Way Reviews, and Report/Block support.
 */
import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SILK_SPRING, tabPanelVariants } from '../utils/motion';
import { safeBack } from '../utils/nav';
import {
  Settings, Package, Heart, Calendar, LogOut, ShieldCheck,
  MapPin, Clock, Inbox, Plus, Wallet, QrCode, MessageCircle, Star, Flag,
  CheckCircle2, Building2, GraduationCap, Phone, Pencil, ChevronLeft, Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { getUserListings, getListingById } from '../services/listings';
import { getUserBookings } from '../services/bookings';
import { getUserWishlist } from '../services/wishlist';
import { getUserById, startChat } from '../services/chat';
import { getBookingReviews, getUserTrustReviews } from '../services/trust';
import { formatPrice, formatDate } from '../utils/formatters';
import { extractPickupPoint } from '../utils/trust';
import {
  TrustBadge,
  SafetyRulesCard,
  HandoverFlowModal,
  TwoWayReviewModal,
  ReportUserModal,
} from '../components/common/TrustComponents';
import ListingCard from '../components/listing/ListingCard';
import RequestsTab from '../components/profile/RequestsTab';
import './ProfileScreen.css';

function getStatusPillLabel(status) {
  const s = (status || 'pending').toLowerCase();
  if (s === 'accepted' || s === 'confirmed') return 'Confirmed';
  if (s === 'active') return 'Active';
  if (s === 'completed' || s === 'returned') return 'Completed';
  if (s === 'rejected' || s === 'cancelled') return 'Cancelled';
  return 'Pending';
}

export default function ProfileScreen() {
  const { user, userData } = useAuth();
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isOwnProfile = !paramUserId || (user && paramUserId === user.uid);
  const targetUserId = isOwnProfile ? user?.uid : paramUserId;

  const [viewedUser, setViewedUser] = useState(null);
  const [activeTab, setActiveTab] = useState(isOwnProfile ? 'bookings' : 'listings');
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [ownerBookings, setOwnerBookings] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [trustReviews, setTrustReviews] = useState([]);
  const [reviewedIds, setReviewedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [handoverBooking, setHandoverBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    setActiveTab(isOwnProfile ? 'bookings' : 'listings');
  }, [isOwnProfile]);

  useEffect(() => {
    if (!targetUserId) return;
    let active = true;

    const loadSummary = async () => {
      setLoading(true);
      try {
        if (isOwnProfile) {
          const [renterRes, listingsRes, ownerRes, reviewsRes] = await Promise.all([
            getUserBookings(targetUserId, 'renter'),
            getUserListings(targetUserId),
            getUserBookings(targetUserId, 'owner'),
            getUserTrustReviews(targetUserId),
          ]);
          if (!active) return;
          setViewedUser(userData);
          setBookings(renterRes);
          setListings(listingsRes);
          setOwnerBookings(ownerRes);
          setTrustReviews(reviewsRes);

          const completed = renterRes.filter((b) =>
            ['completed', 'returned'].includes((b.status || '').toLowerCase())
          );
          const reviewed = new Set();
          await Promise.all(
            completed.map(async (b) => {
              const revs = await getBookingReviews(b.id);
              if (revs.some((r) => r.reviewerId === targetUserId)) reviewed.add(b.id);
            })
          );
          if (active) setReviewedIds(reviewed);
        } else {
          const [otherRes, listingsRes, reviewsRes] = await Promise.allSettled([
            getUserById(targetUserId),
            getUserListings(targetUserId),
            getUserTrustReviews(targetUserId),
          ]);
          if (!active) return;

          const otherListings = listingsRes.status === 'fulfilled' ? listingsRes.value : [];
          const otherReviews = reviewsRes.status === 'fulfilled' ? reviewsRes.value : [];
          const firstListing = otherListings?.[0];

          const resolvedOther =
            otherRes.status === 'fulfilled' && otherRes.value
              ? otherRes.value
              : {
                  uid: targetUserId,
                  name: firstListing?.ownerName || 'PU Student',
                  photo: firstListing?.ownerPhoto || '',
                  location: firstListing?.location || 'Parul University · Vadodara',
                  institute: firstListing?.institute || '',
                  preferredPickup: firstListing?.location || 'Main Food Court',
                  verified: false,
                  rating: 0,
                  completedRentals: 0,
                };

          setViewedUser(resolvedOther);
          setListings(otherListings);
          setTrustReviews(otherReviews);
          setBookings([]);
          setOwnerBookings([]);
          setIsBlocked((userData?.blockedUsers || []).includes(targetUserId));
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, [targetUserId, isOwnProfile, userData]);

  useEffect(() => {
    if (!isOwnProfile || !user || activeTab !== 'wishlist') return;
    let active = true;
    const loadWishlist = async () => {
      setLoading(true);
      try {
        const wishlist = await getUserWishlist(user.uid);
        const items = await Promise.all(wishlist.map((w) => getListingById(w.listingId)));
        if (active) setWishlistItems(items.filter(Boolean));
      } catch (error) {
        console.error('Error loading wishlist:', error);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadWishlist();
    return () => {
      active = false;
    };
  }, [user, activeTab, isOwnProfile]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleMessageUser = async () => {
    if (!user || !targetUserId || isOwnProfile) return;
    try {
      const chat = await startChat('profile-direct', targetUserId, user.uid, `Chat with ${profileData?.name || 'Student'}`);
      navigate(`/chat/${chat.id}`);
    } catch (error) {
      console.error('Error starting direct chat:', error);
    }
  };

  const handleHandoverUpdated = (updated) => {
    setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setHandoverBooking(updated);
  };

  const profileData = isOwnProfile ? userData : viewedUser;
  if (!profileData) {
    return loading ? (
      <main className="wx-profile">
        <div className="skeleton" style={{ height: 180, borderRadius: 24 }} />
      </main>
    ) : null;
  }

  const activeStatuses = new Set(['pending', 'accepted', 'confirmed', 'active']);
  const completedStatuses = new Set(['completed', 'returned', 'accepted', 'confirmed', 'active']);

  const activeRentalsCount = bookings.filter((b) => activeStatuses.has((b.status || '').toLowerCase())).length;
  const completedCount =
    Number(profileData.completedRentals) ||
    bookings.filter((b) => ['completed', 'returned'].includes((b.status || '').toLowerCase())).length +
      ownerBookings.filter((b) => ['completed', 'returned'].includes((b.status || '').toLowerCase())).length;

  const escrowHeld = bookings
    .filter((b) => activeStatuses.has((b.status || '').toLowerCase()))
    .reduce((sum, b) => sum + (Number(b.deposit) || 0), 0);
  const totalEarned = ownerBookings
    .filter((b) => completedStatuses.has((b.status || '').toLowerCase()))
    .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
  const completedEarned = ownerBookings
    .filter((b) => ['completed', 'returned'].includes((b.status || '').toLowerCase()))
    .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

  const tabs = isOwnProfile
    ? [
        { id: 'bookings', label: `My Rentals (${bookings.length})`, icon: Calendar },
        { id: 'listings', label: `My Hostel Closet (${listings.length})`, icon: Package },
        { id: 'requests', label: 'Requests', icon: Inbox },
        { id: 'reviews', label: `Reviews (${trustReviews.length})`, icon: Star },
        { id: 'wallet', label: 'Earnings & Deposits', icon: Wallet },
        { id: 'wishlist', label: 'Wishlist', icon: Heart },
      ]
    : [
        { id: 'listings', label: `Closet (${listings.length})`, icon: Package },
        { id: 'reviews', label: `Reviews (${trustReviews.length})`, icon: Star },
      ];

  const canSeePhone = Boolean(profileData.phone && (isOwnProfile || profileData.showPhonePublic));

  return (
    <main className="wx-profile">
      {!isOwnProfile && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, '/explore')}>
            <ChevronLeft size={18} />
            <span>Back</span>
          </button>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>PU Student Closet Profile</span>
        </div>
      )}

      {/* PU Student Profile Hero Card */}
      <section className="wx-profile-hero">
        <div className="wx-profile-id">
          <div className="wx-profile-avatar-wrap">
            <div className="wx-profile-avatar">
              {profileData.photo ? (
                <img src={profileData.photo} alt={profileData.name} />
              ) : (
                <span>{(profileData.name || '?')[0].toUpperCase()}</span>
              )}
            </div>
            {profileData.verified && (
              <span className="wx-profile-verified-dot" aria-hidden="true">
                <ShieldCheck size={14} color="#856834" />
              </span>
            )}
          </div>

          <div>
            <div className="wx-profile-name-row">
              <h1 className="wx-profile-name">{profileData.name}</h1>
              <TrustBadge
                userData={profileData}
                completedRentals={completedCount}
                rating={profileData.rating}
              />
            </div>
            {profileData.bio && (
              <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--text-muted)' }}>
                {profileData.bio}
              </p>
            )}
            <div className="wx-profile-meta">
              <span><MapPin size={13} /> {profileData.location || 'Parul University · Vadodara'}</span>
              {profileData.responseTime && <span><Clock size={13} /> {profileData.responseTime}</span>}
              <span>{profileData.rating || '0.0'} ★ ({profileData.ratingCount || trustReviews.length})</span>
            </div>
          </div>
        </div>

        <div className="wx-profile-right">
          <div className="wx-profile-kpis">
            <div className="wx-kpi-item">
              <span className="wx-kpi-label">{isOwnProfile ? 'Rentals' : 'Completed'}</span>
              <span className="wx-kpi-value">
                {isOwnProfile ? `${activeRentalsCount} Active` : completedCount}
              </span>
            </div>
            <div className="wx-kpi-item">
              <span className="wx-kpi-label">Listed</span>
              <span className="wx-kpi-value">{listings.length} Outfits</span>
            </div>
            <div className="wx-kpi-item">
              <span className="wx-kpi-label">{isOwnProfile ? 'Earned' : 'Rating'}</span>
              <span className="wx-kpi-value">
                {isOwnProfile ? formatPrice(totalEarned) : `${profileData.rating || '0.0'} ★`}
              </span>
            </div>
          </div>

          <div className="wx-profile-actions">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  className="wx-wiz-btn-primary"
                  style={{ height: 42, padding: '0 18px', fontSize: 13 }}
                  onClick={() => navigate('/listing/new')}
                >
                  <Plus size={15} />
                  <span>Lend an Outfit</span>
                </button>
                <button type="button" className="wx-pdp-icon-btn" onClick={() => navigate('/settings')} aria-label="Settings">
                  <Settings size={17} />
                </button>
                <button type="button" className="wx-pdp-icon-btn" onClick={handleLogout} aria-label="Log out">
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="wx-wiz-btn-primary"
                  style={{ height: 42, padding: '0 18px', fontSize: 13 }}
                  onClick={handleMessageUser}
                >
                  <MessageCircle size={15} />
                  <span>Message</span>
                </button>
                <button
                  type="button"
                  className="wx-report-trigger"
                  onClick={() => setShowReportModal(true)}
                >
                  <Flag size={13} />
                  <span>{isBlocked ? 'Blocked · Manage' : 'Report / Block'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Basic Campus & Contact Details Card */}
      <section className="wx-profile-details-card" aria-label="Basic & campus details">
        <div className="wx-profile-details-head">
          <div>
            <span className="wx-wallet-eyebrow">Campus &amp; Contact Details</span>
            <h2 className="wx-profile-details-title">
              {isOwnProfile ? 'What fellow students see on your profile' : `About ${profileData.name?.split(' ')[0] || 'Student'}`}
            </h2>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              className="wx-booking-btn-secondary"
              onClick={() => navigate('/profile/edit')}
            >
              <Pencil size={13} />
              <span>Edit Details</span>
            </button>
          )}
        </div>

        <div className="wx-profile-details-grid">
          <div className="wx-detail-pill">
            <GraduationCap size={16} color="var(--accent-gold-dark)" />
            <div>
              <span className="wx-detail-label">Institute &amp; Year</span>
              <strong>
                {profileData.institute
                  ? `${profileData.institute}${profileData.semester ? ` · ${profileData.semester}` : ''}`
                  : isOwnProfile
                  ? 'Not added yet'
                  : 'Parul University Student'}
              </strong>
            </div>
          </div>

          <div className="wx-detail-pill">
            <Building2 size={16} color="var(--accent-gold-dark)" />
            <div>
              <span className="wx-detail-label">Hostel / Residence</span>
              <strong>
                {profileData.hostel || (isOwnProfile ? 'Not added yet' : 'PU Campus Resident')}
              </strong>
            </div>
          </div>

          <div className="wx-detail-pill">
            <MapPin size={16} color="var(--accent-gold-dark)" />
            <div>
              <span className="wx-detail-label">Preferred Pickup Point</span>
              <strong>{profileData.preferredPickup || 'Main Food Court'}</strong>
            </div>
          </div>

          <div className="wx-detail-pill">
            <Phone size={16} color="var(--accent-gold-dark)" />
            <div>
              <span className="wx-detail-label">Contact / WhatsApp</span>
              {canSeePhone ? (
                <a href={`tel:${profileData.phone}`} className="wx-detail-link">
                  {profileData.phone}
                  {isOwnProfile && !profileData.showPhonePublic && (
                    <span className="wx-detail-private-tag">Private</span>
                  )}
                </a>
              ) : (
                <strong style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  {isOwnProfile ? 'Not added yet' : 'Shared after booking approval'}
                </strong>
              )}
            </div>
          </div>

          {isOwnProfile && profileData.email && (
            <div className="wx-detail-pill">
              <Mail size={16} color="var(--accent-gold-dark)" />
              <div>
                <span className="wx-detail-label">Account Email</span>
                <strong>{profileData.email}</strong>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section Tabs (Sliding layoutId indicator) */}
      <div className="wx-profile-tabs" role="tablist" aria-label="Profile sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`wx-profile-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {isActive && (
                <motion.span
                  layoutId="profile-active-tab"
                  transition={SILK_SPRING}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'var(--text-primary)',
                    borderRadius: '8px',
                    zIndex: 0,
                  }}
                />
              )}
              <Icon size={15} style={{ position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={tabPanelVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
      {loading && activeTab !== 'requests' && activeTab !== 'wallet' ? (
        <div className="wx-profile-grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 16 }} />
          ))}
        </div>
      ) : activeTab === 'listings' ? (
        listings.length > 0 ? (
          <div className="wx-profile-grid">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <div className="wx-explore-empty">
            <Package size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
            <h3>{isOwnProfile ? 'No hostel closet listings yet' : 'No active listings'}</h3>
            {isOwnProfile && (
              <>
                <p>List your Ethnic Day, Dhoom, or formal outfits with ₹0 listing fee.</p>
                <button type="button" className="wx-apply-btn" onClick={() => navigate('/listing/new')}>
                  Lend an Outfit
                </button>
              </>
            )}
          </div>
        )
      ) : activeTab === 'requests' && isOwnProfile ? (
        <RequestsTab userId={user.uid} userName={userData?.name || ''} />
      ) : activeTab === 'reviews' ? (
        trustReviews.length > 0 ? (
          <div className="wx-bookings-card">
            {trustReviews.map((rev) => (
              <div key={rev.id} className="wx-booking-row">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 14 }}>{rev.reviewerName || 'PU Student'}</strong>
                    <span className="wx-thread-tag" style={{ textTransform: 'uppercase' }}>
                      {rev.reviewerRole === 'owner' ? 'Lender Review' : 'Renter Review'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} fill={n <= (rev.rating || 0) ? '#C9A96E' : 'none'} stroke="#C9A96E" />
                    ))}
                  </div>
                  {rev.comment && (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>{rev.comment}</p>
                  )}
                  {rev.metrics && (
                    <div className="wx-booking-meta">
                      {rev.metrics.outfitCondition && <span>Condition: {rev.metrics.outfitCondition}/5</span>}
                      {rev.metrics.punctuality && <span>· Punctuality: {rev.metrics.punctuality}/5</span>}
                      {rev.metrics.depositSpeed && <span>· Deposit Speed: {rev.metrics.depositSpeed}/5</span>}
                      {rev.metrics.communication && <span>· Communication: {rev.metrics.communication}/5</span>}
                    </div>
                  )}
                </div>
                {rev.listingTitle && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{rev.listingTitle}</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="wx-explore-empty">
            <Star size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
            <h3>No reviews yet</h3>
            <p>Completed campus bookings unlock verified two-way ratings here.</p>
          </div>
        )
      ) : activeTab === 'wallet' && isOwnProfile ? (
        <section className="wx-wallet-card">
          <div className="wx-wallet-head">
            <div>
              <span className="wx-wallet-eyebrow">Earnings &amp; Deposits</span>
              <div className="wx-wallet-balance">{formatPrice(completedEarned)} Completed Earnings</div>
            </div>
            <button type="button" className="wx-apply-btn" onClick={() => navigate('/listing/new')}>
              Lend Another Outfit
            </button>
          </div>

          <div className="wx-wallet-stats">
            <div className="wx-wallet-stat">
              <span>Refundable Deposits</span>
              <strong>{formatPrice(escrowHeld)}</strong>
              <small>Across {activeRentalsCount} active rental{activeRentalsCount === 1 ? '' : 's'}</small>
            </div>
            <div className="wx-wallet-stat">
              <span>Total Lender Revenue</span>
              <strong>{formatPrice(totalEarned)}</strong>
              <small>Confirmed &amp; completed campus bookings</small>
            </div>
          </div>

          <SafetyRulesCard />
        </section>
      ) : activeTab === 'bookings' && isOwnProfile ? (
        bookings.length > 0 ? (
          <div className="wx-bookings-card">
            {bookings.map((b) => {
              const pickupPoint = extractPickupPoint(b.note);
              const status = (b.status || 'pending').toLowerCase();
              const isCompleted = status === 'completed' || status === 'returned';
              const hasReviewed = reviewedIds.has(b.id);

              return (
                <div key={b.id} className="wx-booking-row">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="wx-booking-title">{b.listingTitle || `Booking #${b.id.slice(0, 6)}`}</span>
                      <span className="wx-thread-tag" style={{ textTransform: 'uppercase' }}>
                        {getStatusPillLabel(b.status)}
                      </span>
                    </div>
                    <div className="wx-booking-meta">
                      <span>{b.ownerName ? `Lender: ${b.ownerName}` : 'PU Campus Rental'}</span>
                      {b.startDate && b.endDate && (
                        <span>· {formatDate(b.startDate)} – {formatDate(b.endDate)}</span>
                      )}
                      <span>· {pickupPoint}</span>
                    </div>
                    <div className="wx-booking-amount">
                      {formatPrice(b.amount || b.totalAmount || 0)} rental
                      {b.deposit ? ` · ${formatPrice(b.deposit)} deposit held` : ''}
                    </div>
                  </div>

                  <div className="wx-booking-actions">
                    {b.chatId && (
                      <button
                        type="button"
                        className="wx-booking-btn-secondary"
                        onClick={() => navigate(`/chat/${b.chatId}`)}
                      >
                        <MessageCircle size={14} />
                        <span>Message</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="wx-booking-btn-secondary"
                      onClick={() => setHandoverBooking(b)}
                    >
                      <QrCode size={14} />
                      <span>
                        {status === 'accepted'
                          ? 'Enter Pickup PIN'
                          : status === 'active'
                          ? 'Return PIN & Photos'
                          : 'Handover Pass'}
                      </span>
                    </button>
                    {isCompleted && (
                      hasReviewed ? (
                        <span className="wx-trust-badge wx-trust-badge--gold">
                          <CheckCircle2 size={11} />
                          <span>Reviewed</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="wx-apply-btn"
                          onClick={() => setReviewBooking(b)}
                        >
                          Rate Lender
                        </button>
                      )
                    )}
                    {b.listingId && !isCompleted && (
                      <button
                        type="button"
                        className="wx-apply-btn"
                        onClick={() => navigate(`/listing/${b.listingId}`)}
                      >
                        View Outfit
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="wx-explore-empty">
            <Calendar size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
            <h3>No campus rentals yet</h3>
            <p>Browse verified Parul University outfits and reserve your next look.</p>
            <button type="button" className="wx-apply-btn" onClick={() => navigate('/explore')}>
              Explore Collection
            </button>
          </div>
        )
      ) : wishlistItems.length > 0 ? (
        <div className="wx-profile-grid">
          {wishlistItems.map((l) => <ListingCard key={l.id} listing={l} isWishlisted={true} />)}
        </div>
      ) : (
        <div className="wx-explore-empty">
          <Heart size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
          <h3>No saved outfits yet</h3>
          <p>Tap the heart icon on any piece to save it to your wishlist.</p>
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      <HandoverFlowModal
        booking={handoverBooking}
        role="renter"
        onClose={() => setHandoverBooking(null)}
        onUpdated={handleHandoverUpdated}
      />

      <TwoWayReviewModal
        booking={reviewBooking}
        role="renter"
        userId={user?.uid}
        userName={userData?.name || ''}
        onClose={() => setReviewBooking(null)}
        onSubmitted={(id) => {
          setReviewedIds((prev) => new Set(prev).add(id));
        }}
      />

      {!isOwnProfile && user && profileData && (
        <ReportUserModal
          open={showReportModal}
          onClose={() => setShowReportModal(false)}
          reporterId={user.uid}
          reporterName={userData?.name || user.displayName || ''}
          targetUserId={targetUserId}
          targetName={profileData.name || 'Student'}
          isBlocked={isBlocked}
          onBlockChanged={(next) => setIsBlocked(next)}
        />
      )}
    </main>
  );
}
