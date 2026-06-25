/**
 * Product Detail Screen
 * Full listing view with image slider, owner info, details, booking CTA.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Share2, MessageCircle, MapPin, Star, Shield, ChevronLeft, ChevronRight, Calendar, Tag, Ruler, Palette, Package, Sparkles, MoreVertical, Edit, Trash2, Eye, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getListingById, incrementListingViews, deleteListing } from '../services/listings';
import { getListingBookings, getUserPendingBookingForListing } from '../services/bookings';
import { startChat, getUserById } from '../services/chat';
import { getReviews } from '../services/reviews';
import { addToWishlist, removeFromWishlist, isInWishlist } from '../services/wishlist';
import { formatPrice, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import './ProductDetailScreen.css';

export default function ProductDetailScreen() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [owner, setOwner] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [showOwnerMenu, setShowOwnerMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentlyBooked, setCurrentlyBooked] = useState(null);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);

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

      const [ownerData, reviewData, bookings] = await Promise.all([
        getUserById(data.ownerId),
        getReviews(id),
        getListingBookings(id)
      ]);
      setOwner(ownerData);
      setReviews(reviewData);

      // Check current availability
      const now = new Date();
      now.setHours(0,0,0,0);
      for (let b of bookings) {
        const start = new Date(b.startDate);
        const end = new Date(b.endDate);
        start.setHours(0,0,0,0);
        end.setHours(0,0,0,0);
        if (now >= start && now <= end) {
          setCurrentlyBooked(b);
          break;
        }
      }

      if (user) {
        const [inWishlist, hasPending] = await Promise.all([
          isInWishlist(user.uid, id),
          getUserPendingBookingForListing(user.uid, id)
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
      navigate('/my-listings', { replace: true });
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-screen">
        <div className="detail-image-skeleton skeleton" />
        <div className="page-container">
          <div className="skeleton" style={{ height: 32, width: '60%', marginTop: 24 }} />
          <div className="skeleton" style={{ height: 20, width: '40%', marginTop: 12 }} />
          <div className="skeleton" style={{ height: 100, marginTop: 24 }} />
        </div>
      </div>
    );
  }

  if (!listing) return null;

  const images = listing.images?.length ? listing.images : ['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800'];

  return (
    <div className="detail-screen">
      {/* Image Slider */}
      <div className="detail-image-section">
        <button className="detail-back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>

        <div className="detail-image-slider">
          <motion.img
            key={currentImage}
            src={images[currentImage]}
            alt={listing.title}
            className="detail-main-image"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />

          {images.length > 1 && (
            <>
              <button className="slider-nav prev" onClick={() => setCurrentImage(Math.max(0, currentImage - 1))} disabled={currentImage === 0}>
                <ChevronLeft size={20} />
              </button>
              <button className="slider-nav next" onClick={() => setCurrentImage(Math.min(images.length - 1, currentImage + 1))} disabled={currentImage === images.length - 1}>
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <div className="slider-dots">
            {images.map((_, i) => (
              <button key={i} className={`slider-dot ${i === currentImage ? 'active' : ''}`} onClick={() => setCurrentImage(i)} />
            ))}
          </div>
        </div>

        {!isOwner && (
          <div className="detail-image-actions">
            <button className={`action-circle ${wishlisted ? 'liked' : ''}`} onClick={toggleWishlist}>
              <Heart size={20} fill={wishlisted ? '#B76E79' : 'none'} />
            </button>
            <button className="action-circle" onClick={handleShare}>
              <Share2 size={20} />
            </button>
          </div>
        )}

        {/* Owner Menu */}
        {isOwner && (
          <div className="owner-action-menu">
            <button className="owner-action-btn" onClick={() => setShowOwnerMenu(!showOwnerMenu)}>
              <MoreVertical size={20} />
            </button>
            
            <AnimatePresence>
              {showOwnerMenu && (
                <motion.div 
                  className="owner-dropdown"
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                >
                  <button className="dropdown-item" onClick={() => navigate(`/listing/${id}/edit`)}>
                    <Edit size={16} /> Edit Listing
                  </button>
                  <button className="dropdown-item" onClick={handleShare}>
                    <Share2 size={16} /> Share Listing
                  </button>
                  <button className="dropdown-item danger" onClick={() => {
                    setShowOwnerMenu(false);
                    setShowDeleteConfirm(true);
                  }}>
                    <Trash2 size={16} /> Remove Listing
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="detail-content page-container">
        
        {/* Booked Banner */}
        {currentlyBooked && !isOwner && (
          <div className="detail-booked-banner">
            <Calendar size={18} />
            <div>
              <p className="banner-title">This dress is currently booked.</p>
              <p className="banner-sub">Available again on: <strong>{formatDate(new Date(new Date(currentlyBooked.endDate).getTime() + 86400000).toISOString())}</strong></p>
            </div>
          </div>
        )}

        <div className="detail-main">
          {/* Title & Price */}
          <div className="detail-title-section">
            <div>
              {isOwner && (
                <div className="owner-badge">
                  <Shield size={12} fill="white" /> You are the owner of this listing
                </div>
              )}
              {listing.brand && <p className="detail-brand">{listing.brand}</p>}
              <h1 className="detail-title">{listing.title}</h1>
              <div className="detail-meta-row">
                {listing.averageRating > 0 && (
                  <span className="detail-rating"><Star size={14} fill="#C9A96E" stroke="#C9A96E" /> {listing.averageRating} ({listing.reviewCount})</span>
                )}
                {listing.location && (
                  <span className="detail-location"><MapPin size={14} /> {listing.location}</span>
                )}
              </div>
            </div>
            <div className="detail-price-card">
              <span className="detail-price">{formatPrice(listing.pricePerDay)}</span>
              <span className="detail-price-label">/day</span>
              {listing.deposit > 0 && <p className="detail-deposit">Deposit: {formatPrice(listing.deposit)}</p>}
            </div>
          </div>

          {/* Owner Analytics */}
          {isOwner && (
            <div className="analytics-row">
              <div className="analytics-stat">
                <Eye size={16} /> {listing.views || 0} Views
              </div>
              <div className="analytics-stat">
                <Heart size={16} /> {listing.favorites || 0} Saves
              </div>
              <div className="analytics-stat">
                <Activity size={16} /> {listing.status || 'Active'}
              </div>
            </div>
          )}

          {/* Owner */}
          {owner && !isOwner && (
            <div className="detail-owner-card" onClick={() => navigate(`/profile/${owner.uid}`)}>
              <div className="owner-avatar">
                {owner.photo ? <img src={owner.photo} alt={owner.name} /> : <span>{(owner.name || '?')[0]}</span>}
              </div>
              <div className="owner-info">
                <p className="owner-name">{owner.name} {owner.verified && <Shield size={14} className="verified-badge" />}</p>
                <p className="owner-meta">{owner.responseTime || 'Usually responds within an hour'}</p>
              </div>
              {!hasPendingRequest && (
                <button className="owner-chat-btn" onClick={(e) => { e.stopPropagation(); handleChat(); }}>
                  <MessageCircle size={18} />
                </button>
              )}
            </div>
          )}

          {/* Details Grid */}
          <div className="detail-specs">
            <h3 className="specs-title">Details</h3>
            <div className="specs-grid">
              {listing.size && <div className="spec-item"><Ruler size={16} /><span className="spec-label">Size</span><span className="spec-value">{listing.size}</span></div>}
              {listing.color && <div className="spec-item"><Palette size={16} /><span className="spec-label">Color</span><span className="spec-value">{listing.color}</span></div>}
              {listing.condition && <div className="spec-item"><Package size={16} /><span className="spec-label">Condition</span><span className="spec-value">{listing.condition}</span></div>}
              {listing.category && <div className="spec-item"><Tag size={16} /><span className="spec-label">Category</span><span className="spec-value">{listing.category}</span></div>}
              {listing.occasion && <div className="spec-item"><Sparkles size={16} /><span className="spec-label">Occasion</span><span className="spec-value">{listing.occasion}</span></div>}
              {listing.material && <div className="spec-item"><span className="spec-icon">🧵</span><span className="spec-label">Material</span><span className="spec-value">{listing.material}</span></div>}
            </div>
          </div>

          {/* Description */}
          {listing.description && (
            <div className="detail-description">
              <h3>About this outfit</h3>
              <p>{listing.description}</p>
            </div>
          )}

          {/* Reviews */}
          <div className="detail-reviews">
            <h3>Reviews ({reviews.length})</h3>
            {reviews.length > 0 ? reviews.slice(0, 3).map(r => (
              <div key={r.id} className="review-item">
                <div className="review-header">
                  <span className="review-name">{r.renterName || r.userName || 'Anonymous'}</span>
                  <div className="review-stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} fill={i < r.rating ? '#C9A96E' : 'none'} stroke="#C9A96E" />
                    ))}
                  </div>
                </div>
                <p className="review-text">{r.comment || r.text}</p>
                {r.createdAt && <span className="review-date">{formatDate(r.createdAt, 'relative')}</span>}
              </div>
            )) : (
              <p className="no-reviews">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Sticky CTA (Hidden for Owner) */}
        {!isOwner && (
          <div className="detail-cta-bar">
            <div className="cta-price-info">
              <span className="cta-price">{formatPrice(listing.pricePerDay)}</span>
              <span className="cta-price-sub">/day</span>
            </div>
            {hasPendingRequest ? (
              <Button 
                variant="outline" 
                size="lg" 
                disabled={true}
                icon={<Calendar size={18} />}
              >
                Request Sent (Pending Approval)
              </Button>
            ) : (
              <Button 
                variant="primary" 
                size="lg" 
                onClick={() => navigate(`/listing/${id}/book`)}
                icon={<Calendar size={18} />}
                disabled={!!currentlyBooked}
              >
                {currentlyBooked ? 'Currently Unavailable' : 'Book Now'}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <motion.div 
              className="delete-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="delete-modal-icon">
                <Trash2 size={32} />
              </div>
              <h2>Remove Listing?</h2>
              <p>Are you sure you want to delete "{listing.title}"? This action cannot be undone.</p>
              
              <div className="delete-modal-actions">
                <Button variant="outline" fullWidth onClick={() => setShowDeleteConfirm(false)}>
                  Cancel
                </Button>
                <Button variant="danger" fullWidth onClick={handleDelete} loading={isDeleting}>
                  Yes, Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div style={{ height: 100 }} />
    </div>
  );
}
