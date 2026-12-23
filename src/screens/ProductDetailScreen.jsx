/**
 * Product Detail Screen
 * Luxury editorial listing view adapted from Stitch ProductDetail.html.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { safeBack } from '../utils/nav';
import {
  Heart, Share2, MessageCircle, MapPin, Star, Shield, ShieldCheck,
  ChevronLeft, ChevronRight, Calendar, Tag, Ruler, Palette, Package,
  Sparkles, MoreVertical, Edit, Trash2, Eye, Activity, ArrowRight, Flag,
  GraduationCap, Building2, Phone, Clock, User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getListingById, getUserListings, incrementListingViews, deleteListing } from '../services/listings';
import { getListingBookings, getUserPendingBookingForListing } from '../services/bookings';
import { startChat, getUserById } from '../services/chat';
import { getReviews } from '../services/reviews';
import { addToWishlist, removeFromWishlist, isInWishlist } from '../services/wishlist';
import { formatPrice, formatDate } from '../utils/formatters';
import { PU_HANDOVER_SPOTS } from '../utils/trust';
import { LUXURY_EASE, VIEWPORT_ONCE, staggerContainer } from '../utils/motion';
import BrandMonogram from '../components/common/BrandMonogram';
import ListingCard from '../components/listing/ListingCard';
import { TrustBadge, SafetyRulesCard, ReportUserModal } from '../components/common/TrustComponents';
import './ProductDetailScreen.css';

export default function ProductDetailScreen() {
  const { id } = useParams();
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing] = useState(null);
  const [owner, setOwner] = useState(null);
  const [ownerListings, setOwnerListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [showOwnerMenu, setShowOwnerMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentlyBooked, setCurrentlyBooked] = useState(null);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [pickupSpot, setPickupSpot] = useState('Main Food Court');
  const [showReportModal, setShowReportModal] = useState(false);

  const isOwner = user && listing && user.uid === listing.ownerId;

  useEffect(() => {
    loadListing();
  }, [id]);

  const loadListing = async () => {
    try {
      const data = await getListingById(id);
      if (!data) { navigate('/home'); return; }
      setListing(data);
      incrementListingViews(id);

      const [ownerRes, ownerItemsRes, reviewRes, bookingsRes] = await Promise.allSettled([
        getUserById(data.ownerId),
        getUserListings(data.ownerId),
        getReviews(id),
        getListingBookings(id),
      ]);

      const fallbackOwner = data.ownerId
        ? {
            uid: data.ownerId,
            name: data.ownerName || 'PU Student',
            photo: data.ownerPhoto || '',
            location: data.location || 'Parul University · Vadodara',
            institute: data.institute || '',
            hostel: data.hostel || '',
            preferredPickup: data.location || 'Main Food Court',
            verified: false,
            rating: 0,
            completedRentals: 0,
          }
        : null;

      const ownerData =
        ownerRes.status === 'fulfilled' && ownerRes.value
          ? ownerRes.value
          : fallbackOwner;
      setOwner(ownerData);

      const ownerItems = ownerItemsRes.status === 'fulfilled' ? ownerItemsRes.value : [];
      setOwnerListings((ownerItems || []).filter((item) => item.id !== id));

      const reviewData = reviewRes.status === 'fulfilled' ? reviewRes.value : [];
      setReviews(reviewData);

      const bookings = bookingsRes.status === 'fulfilled' ? bookingsRes.value : [];

      const now = new Date();
      now.setHours(0, 0, 0, 0);
      for (const b of bookings) {
        const start = new Date(b.startDate);
        const end = new Date(b.endDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        if (now >= start && now <= end) {
          setCurrentlyBooked(b);
          break;
        }
      }

      if (user) {
        const [inWishlist, hasPending] = await Promise.all([
          isInWishlist(user.uid, id),
          getUserPendingBookingForListing(user.uid, id),
        ]);
        setWishlisted(inWishlist);
        setHasPendingRequest(hasPending);
      }
    } catch (error) {
      console.error('Error loading listing:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      const chat = await startChat(id, listing.ownerId, user.uid, listing.title);
      navigate(`/chat/${chat.id}`);
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  const toggleWishlist = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      if (wishlisted) {
        await removeFromWishlist(user.uid, id);
      } else {
        await addToWishlist(user.uid, id);
      }
      setWishlisted(!wishlisted);
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: listing.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
    setShowOwnerMenu(false);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteListing(id);
      navigate('/profile', { replace: true });
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="wx-pdp">
        <div className="wx-pdp-body">
          <div className="skeleton" style={{ height: 420, borderRadius: 24 }} />
        </div>
      </div>
    );
  }

  if (!listing) return null;

  const images = listing.images?.length
    ? listing.images
    : ['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800'];

  return (
    <div className="wx-pdp">
      {/* Focused Header */}
      <header className="wx-pdp-header">
        <div className="wx-pdp-header-inner">
          <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, '/explore')}>
            <ChevronLeft size={18} />
            <span>Back</span>
          </button>

          <button type="button" onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <BrandMonogram size={28} />
          </button>

          <div className="wx-pdp-header-actions">
            {!isOwner ? (
              <>
                <button type="button" className={`wx-pdp-icon-btn ${wishlisted ? 'liked' : ''}`} onClick={toggleWishlist} aria-label="Toggle wishlist">
                  <Heart size={17} fill={wishlisted ? '#9A5662' : 'none'} stroke={wishlisted ? '#9A5662' : 'currentColor'} />
                </button>
                <button type="button" className="wx-pdp-icon-btn" onClick={handleShare} aria-label="Share">
                  <Share2 size={17} />
                </button>
              </>
            ) : (
              <>
                <button type="button" className="wx-pdp-icon-btn" onClick={() => setShowOwnerMenu(!showOwnerMenu)} aria-label="Owner options">
                  <MoreVertical size={17} />
                </button>
                <AnimatePresence>
                  {showOwnerMenu && (
                    <motion.div
                      className="wx-owner-dropdown"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                    >
                      <button type="button" onClick={() => navigate(`/listing/${id}/edit`)}>
                        <Edit size={15} /> Edit Listing
                      </button>
                      <button type="button" onClick={handleShare}>
                        <Share2 size={15} /> Share Listing
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => {
                          setShowOwnerMenu(false);
                          setShowDeleteConfirm(true);
                        }}
                      >
                        <Trash2 size={15} /> Remove Listing
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="wx-pdp-body">
        {/* Breadcrumb */}
        <nav className="wx-pdp-breadcrumb" aria-label="Breadcrumb">
          <button type="button" onClick={() => navigate('/explore')}>Explore</button>
          <span>/</span>
          {listing.category && (
            <>
              <button type="button" onClick={() => navigate(`/explore?category=${listing.category}`)} style={{ textTransform: 'capitalize' }}>
                {listing.category}
              </button>
              <span>/</span>
            </>
          )}
          <span style={{ color: 'var(--text-primary)' }}>{listing.title}</span>
        </nav>

        {/* Two-Column Showcase */}
        <section className="wx-pdp-grid">
          {/* Left: Gallery */}
          <div className="wx-pdp-gallery">
            <div className="wx-pdp-main-frame">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImage}
                  src={images[currentImage]}
                  alt={listing.title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.34, ease: LUXURY_EASE }}
                />
              </AnimatePresence>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="wx-pdp-nav-btn prev"
                    onClick={() => setCurrentImage(Math.max(0, currentImage - 1))}
                    disabled={currentImage === 0}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="wx-pdp-nav-btn next"
                    onClick={() => setCurrentImage(Math.min(images.length - 1, currentImage + 1))}
                    disabled={currentImage === images.length - 1}
                    aria-label="Next photo"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="wx-pdp-thumbs">
                {images.slice(0, 4).map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`wx-pdp-thumb ${i === currentImage ? 'is-active' : ''}`}
                    onClick={() => setCurrentImage(i)}
                  >
                    <img src={src} alt={`${listing.title} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specs & Booking Card */}
          <div className="wx-pdp-card">
            {currentlyBooked && !isOwner && (
              <div className="wx-pdp-booked-banner">
                <Calendar size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Currently booked</strong> — available again on{' '}
                  {formatDate(new Date(new Date(currentlyBooked.endDate).getTime() + 86400000).toISOString())}.
                </div>
              </div>
            )}

            {isOwner && (
              <div className="wx-pdp-owner-banner">
                <Shield size={12} /> You own this listing
              </div>
            )}

            <div className="wx-pdp-title-block">
              {listing.brand && <p className="wx-home-eyebrow" style={{ margin: 0 }}>{listing.brand}</p>}
              <h1 className="wx-pdp-title">{listing.title}</h1>

              <div className="wx-pdp-price-row">
                <div className="wx-pdp-price">
                  {formatPrice(listing.pricePerDay)} <span>/ day</span>
                </div>
                {listing.deposit > 0 && (
                  <span className="wx-pdp-deposit">Refundable deposit: {formatPrice(listing.deposit)}</span>
                )}
              </div>

              <div className="wx-pdp-meta-row">
                {listing.averageRating > 0 && (
                  <span>
                    <Star size={13} fill="#856834" stroke="#856834" />
                    <strong style={{ color: 'var(--text-primary)' }}>{listing.averageRating}</strong>
                    ({listing.reviewCount || reviews.length})
                  </span>
                )}
                {listing.location && (
                  <span><MapPin size={13} /> {listing.location}</span>
                )}
              </div>
            </div>

            {isOwner && (
              <div className="wx-pdp-analytics">
                <div className="wx-pdp-stat">
                  <Eye size={15} />
                  <strong>{listing.views || 0}</strong>
                  <span>Views</span>
                </div>
                <div className="wx-pdp-stat">
                  <Heart size={15} />
                  <strong>{listing.favorites || 0}</strong>
                  <span>Saves</span>
                </div>
                <div className="wx-pdp-stat">
                  <Activity size={15} />
                  <strong>{listing.status || 'Active'}</strong>
                  <span>Status</span>
                </div>
              </div>
            )}

            {/* Owner Profile Section */}
            {owner && !isOwner && (
              <div className="wx-lender-card">
                <div className="wx-lender-head" onClick={() => navigate(`/profile/${owner.uid}`)}>
                  <div className="wx-pdp-owner-left">
                    <div className="wx-pdp-owner-avatar" style={{ width: 48, height: 48, border: '1.5px solid var(--accent-gold)' }}>
                      {owner.photo ? <img src={owner.photo} alt={owner.name} /> : <span>{(owner.name || '?')[0].toUpperCase()}</span>}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="wx-pdp-owner-name" style={{ flexWrap: 'wrap' }}>
                        <span>{owner.name}</span>
                        <TrustBadge userData={owner} compact />
                      </div>
                      <div className="wx-pdp-owner-sub" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>{owner.rating || '0.0'} ★</span>
                        <span>·</span>
                        <span>{owner.completedRentals || 0} rentals</span>
                        <span>·</span>
                        <span>{ownerListings.length + 1} listed</span>
                      </div>
                    </div>
                  </div>
                  <ShieldCheck size={18} color="#856834" style={{ flexShrink: 0 }} />
                </div>

                {owner.bio && (
                  <p className="wx-lender-bio">{owner.bio}</p>
                )}

                <div className="wx-lender-details">
                  <div className="wx-lender-detail-row">
                    <GraduationCap size={14} color="var(--accent-gold-dark)" />
                    <span>
                      {owner.institute
                        ? `${owner.institute}${owner.semester ? ` · ${owner.semester}` : ''}`
                        : 'Parul University Student'}
                    </span>
                  </div>
                  <div className="wx-lender-detail-row">
                    <Building2 size={14} color="var(--accent-gold-dark)" />
                    <span>{owner.hostel || 'PU Campus Resident'}</span>
                  </div>
                  <div className="wx-lender-detail-row">
                    <MapPin size={14} color="var(--accent-gold-dark)" />
                    <span>Pickup: {owner.preferredPickup || listing.location || 'Main Food Court'}</span>
                  </div>
                  <div className="wx-lender-detail-row">
                    <Clock size={14} color="var(--accent-gold-dark)" />
                    <span>{owner.responseTime || 'Usually responds within an hour'}</span>
                  </div>
                  <div className="wx-lender-detail-row">
                    <Phone size={14} color="var(--accent-gold-dark)" />
                    {owner.phone && owner.showPhonePublic ? (
                      <a href={`tel:${owner.phone}`} className="wx-lender-phone-link">{owner.phone}</a>
                    ) : (
                      <span>Contact shared after booking approval</span>
                    )}
                  </div>
                </div>

                <div className="wx-lender-actions">
                  <button
                    type="button"
                    className="wx-lender-profile-btn"
                    onClick={() => navigate(`/profile/${owner.uid}`)}
                  >
                    <User size={14} />
                    <span>View Full Profile</span>
                  </button>
                  {user && (
                    <button
                      type="button"
                      className="wx-report-trigger"
                      onClick={() => setShowReportModal(true)}
                    >
                      <Flag size={12} />
                      <span>Report</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Campus Handover Point Selector */}
            {!isOwner && !hasPendingRequest && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>
                  Preferred Campus Handover Point
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {PU_HANDOVER_SPOTS.map((spot) => (
                    <button
                      key={spot}
                      type="button"
                      className={`wx-pdp-pickup-chip ${pickupSpot === spot ? 'is-active' : ''}`}
                      onClick={() => setPickupSpot(spot)}
                    >
                      {spot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Actions */}
            {!isOwner && (
              <div className="wx-pdp-ctas">
                {hasPendingRequest ? (
                  <button type="button" className="wx-pdp-btn-secondary" disabled style={{ opacity: 0.7, cursor: 'not-allowed' }}>
                    <Calendar size={16} />
                    <span>Request Sent · Pending Approval</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="wx-pdp-btn-primary"
                    onClick={() => navigate(`/listing/${id}/book`, { state: { pickupSpot } })}
                    disabled={!!currentlyBooked}
                  >
                    <span>{currentlyBooked ? 'Currently Unavailable' : `Reserve · ${formatPrice(listing.pricePerDay)}/day`}</span>
                    <ArrowRight size={16} />
                  </button>
                )}

                {!hasPendingRequest && owner && (
                  <button type="button" className="wx-pdp-btn-secondary" onClick={handleChat}>
                    <MessageCircle size={16} />
                    <span>Message {owner.name?.split(' ')[0] || 'Owner'}</span>
                  </button>
                )}
              </div>
            )}

            {/* Specifications Grid */}
            <div className="wx-pdp-specs">
              {listing.size && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label"><Ruler size={12} /> Size</span>
                  <span className="wx-pdp-spec-value">{listing.size}</span>
                </div>
              )}
              {listing.color && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label"><Palette size={12} /> Color</span>
                  <span className="wx-pdp-spec-value">{listing.color}</span>
                </div>
              )}
              {listing.condition && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label"><Package size={12} /> Condition</span>
                  <span className="wx-pdp-spec-value">{listing.condition}</span>
                </div>
              )}
              {listing.category && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label"><Tag size={12} /> Category</span>
                  <span className="wx-pdp-spec-value">{listing.category}</span>
                </div>
              )}
              {listing.occasion && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label"><Sparkles size={12} /> Occasion</span>
                  <span className="wx-pdp-spec-value">{listing.occasion}</span>
                </div>
              )}
              {listing.material && (
                <div className="wx-pdp-spec">
                  <span className="wx-pdp-spec-label">Material</span>
                  <span className="wx-pdp-spec-value">{listing.material}</span>
                </div>
              )}
            </div>

            {listing.description && (
              <div className="wx-pdp-desc">
                <h3>Description</h3>
                <p>{listing.description}</p>
              </div>
            )}

            <SafetyRulesCard compact />
          </div>
        </section>

        {/* More from This Lender's Closet */}
        {owner && !isOwner && ownerListings.length > 0 && (
          <motion.section
            className="wx-lender-closet"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.48, ease: LUXURY_EASE }}
          >
            <div className="wx-lender-closet-head">
              <div>
                <p className="wx-home-eyebrow" style={{ margin: 0 }}>Lender Closet</p>
                <h3 style={{ margin: '4px 0 0' }}>More outfits listed by {owner.name?.split(' ')[0] || 'this student'}</h3>
              </div>
              <button
                type="button"
                className="wx-lender-profile-btn"
                onClick={() => navigate(`/profile/${owner.uid}`)}
              >
                <span>See All ({ownerListings.length + 1})</span>
                <ArrowRight size={14} />
              </button>
            </div>
            <motion.div
              className="wx-lender-closet-grid"
              variants={staggerContainer(0.05)}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              {ownerListings.slice(0, 4).map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </motion.div>
          </motion.section>
        )}

        {/* Reviews */}
        <motion.section
          className="wx-pdp-reviews"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.45, ease: LUXURY_EASE }}
        >
          <h3>Reviews ({reviews.length})</h3>
          {reviews.length > 0 ? (
            reviews.slice(0, 5).map((r) => (
              <div key={r.id} className="wx-review-card">
                <div className="wx-review-top">
                  <strong style={{ fontSize: 14 }}>{r.renterName || r.userName || 'Anonymous'}</strong>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={13} fill={i < r.rating ? '#C9A96E' : 'none'} stroke="#C9A96E" />
                    ))}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>{r.comment || r.text}</p>
                {r.createdAt && <span style={{ fontSize: 12, color: 'var(--text-light)' }}>{formatDate(r.createdAt, 'relative')}</span>}
              </div>
            ))
          ) : (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>No reviews yet for this piece.</p>
          )}
        </motion.section>
      </main>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="wx-modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <motion.div
              className="wx-modal-card"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Trash2 size={28} color="#BA1A1A" />
              <h2>Remove Listing?</h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>
                Are you sure you want to delete &ldquo;{listing.title}&rdquo;? This cannot be undone.
              </p>
              <div className="wx-modal-actions">
                <button type="button" className="wx-pdp-btn-secondary" style={{ height: 46 }} onClick={() => setShowDeleteConfirm(false)}>
                  Cancel
                </button>
                <button type="button" className="wx-btn-danger" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {owner && user && (
        <ReportUserModal
          open={showReportModal}
          onClose={() => setShowReportModal(false)}
          reporterId={user.uid}
          reporterName={userData?.name || user.displayName || ''}
          targetUserId={owner.uid}
          targetName={owner.name || 'Student'}
          listingId={id}
          isBlocked={(userData?.blockedUsers || []).includes(owner.uid)}
        />
      )}
    </div>
  );
}
