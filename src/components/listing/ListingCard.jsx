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
    ? listing.images[0]
    : 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400';

  return (
    <motion.div
      className="listing-card"
      onClick={() => navigate(`/listing/${listing.id}`)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      layout
    >
      <div className="listing-card-image-wrapper">
        {!imageLoaded && <div className="listing-card-skeleton skeleton" />}
        <img
          src={mainImage}
          alt={listing.title}
          className={`listing-card-image ${imageLoaded ? 'loaded' : ''}`}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />
        <button
          className={`listing-card-heart ${liked ? 'liked' : ''}`}
          onClick={handleWishlist}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={18} fill={liked ? '#B76E79' : 'none'} stroke={liked ? '#B76E79' : 'white'} />
        </button>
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
        <div className="listing-card-header">
          <h3 className="listing-card-title">{listing.title}</h3>
          {listing.averageRating > 0 && (
            <div className="listing-card-rating">
              <Star size={13} fill="#C9A96E" stroke="#C9A96E" />
              <span>{listing.averageRating}</span>
            </div>
          )}
        </div>

        {listing.brand && (
          <p className="listing-card-brand">{listing.brand}</p>
        )}

        <div className="listing-card-meta">
          {listing.size && <span className="listing-card-tag">{listing.size}</span>}
          {listing.category && <span className="listing-card-tag">{listing.category}</span>}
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
