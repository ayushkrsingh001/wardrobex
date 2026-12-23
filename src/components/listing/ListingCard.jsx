/**
 * ListingCard Component
 * Glassmorphism card for dress listings with hover animations.
 */
import { motion } from 'framer-motion';
import { Heart, MapPin, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getListingBookings } from '../../services/bookings';
import { formatPrice, formatDate } from '../../utils/formatters';
import { optimizeCloudinaryUrl } from '../../utils/image';
import { SILK_SPRING, POP_SPRING, LUXURY_EASE } from '../../utils/motion';
import './ListingCard.css';

export default function ListingCard({ listing, onWishlistToggle, isWishlisted = false }) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(isWishlisted);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [availability, setAvailability] = useState({ color: 'green', text: '' });

  const handleWishlist = (e) => {
    e.stopPropagation();
    setLiked(!liked);
    if (onWishlistToggle) onWishlistToggle(listing.id, !liked);
  };

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const bookings = await getListingBookings(listing.id);
        if (bookings.length === 0) return;
        
        const now = new Date();
        now.setHours(0,0,0,0);
        
        let currentlyBooked = null;
        let nextBooking = null;

        for (let b of bookings) {
          const start = new Date(b.startDate);
          const end = new Date(b.endDate);
          start.setHours(0,0,0,0);
          end.setHours(0,0,0,0);
          
          if (now >= start && now <= end) {
            currentlyBooked = b;
          } else if (now < start) {
            if (!nextBooking || start < new Date(nextBooking.startDate)) {
              nextBooking = b;
            }
          }
        }

        if (currentlyBooked) {
          setAvailability({ color: 'red', text: `Booked until ${formatDate(currentlyBooked.endDate)}` });
        } else if (nextBooking) {
          const diffDays = Math.ceil((new Date(nextBooking.startDate) - now) / (1000 * 60 * 60 * 24));
          if (diffDays <= 7) {
            setAvailability({ color: 'orange', text: `Available till ${formatDate(nextBooking.startDate)}` });
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchAvailability();
  }, [listing.id]);

  const mainImage = listing.images && listing.images.length > 0
    ? optimizeCloudinaryUrl(listing.images[0], 640)
    : 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400';

  return (
    <motion.div
      className="listing-card"
      onClick={() => navigate(`/listing/${listing.id}`)}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      transition={SILK_SPRING}
    >
      <div className="listing-card-image-wrapper">
        {!imageLoaded && <div className="listing-card-skeleton skeleton" />}
        <motion.img
          src={mainImage}
          alt={listing.title}
          className={`listing-card-image ${imageLoaded ? 'loaded' : ''}`}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
          decoding="async"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={imageLoaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.48, ease: LUXURY_EASE }}
        />
        <motion.button
          className={`listing-card-heart ${liked ? 'liked' : ''}`}
          onClick={handleWishlist}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          whileTap={{ scale: 0.78 }}
          animate={liked ? { scale: [1, 1.24, 1] } : { scale: 1 }}
          transition={POP_SPRING}
        >
          <Heart size={16} strokeWidth={1.75} fill={liked ? '#9A5662' : 'none'} stroke={liked ? '#9A5662' : 'currentColor'} />
        </motion.button>
        {availability.text && (
          <span className={`listing-card-availability badge-${availability.color}`}>
            {availability.text}
          </span>
        )}
        {!availability.text && listing.condition === 'new' && (
          <span className="listing-card-badge">New</span>
        )}
      </div>

      <div className="listing-card-content">
        <div>
          {listing.brand && (
            <p className="listing-card-brand">{listing.brand}</p>
          )}
          <div className="listing-card-header">
            <h3 className="listing-card-title">{listing.title}</h3>
            {listing.averageRating > 0 && (
              <div className="listing-card-rating">
                <Star size={12} fill="#856834" stroke="#856834" />
                <span>{listing.averageRating}</span>
              </div>
            )}
          </div>

          <div className="listing-card-meta">
            {listing.size && <span className="listing-card-tag">{listing.size}</span>}
            {listing.category && <span className="listing-card-tag">{listing.category}</span>}
          </div>

          {listing.ownerId && listing.ownerName && (
            <button
              type="button"
              className="listing-card-owner"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/profile/${listing.ownerId}`);
              }}
            >
              <span className="listing-card-owner-avatar">
                {listing.ownerPhoto ? (
                  <img src={optimizeCloudinaryUrl(listing.ownerPhoto, 96)} alt="" loading="lazy" decoding="async" />
                ) : (
                  listing.ownerName[0]?.toUpperCase() || '?'
                )}
              </span>
              <span className="listing-card-owner-name">{listing.ownerName}</span>
            </button>
          )}
        </div>

        <div className="listing-card-footer">
          <div className="listing-card-price">
            <span className="price-amount">{formatPrice(listing.pricePerDay)}</span>
            <span className="price-label">/day</span>
          </div>
          {listing.location && (
            <div className="listing-card-location">
              <MapPin size={12} />
              <span>{listing.location}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
