/**
 * Booking Screen
 * Date selection, price breakdown, and booking confirmation.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Calendar, Truck, Shield, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getListingById } from '../services/listings';
import { createBooking, getListingBookings } from '../services/bookings';
import { sendBookingConfirmation } from '../services/email';
import { createNotification } from '../services/notifications';
import { formatPrice, calculateRentalCost, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import './BookingScreen.css';

export default function BookingScreen() {
  const { id } = useParams();
  const { user, userData } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [note, setNote] = useState('');
  const [includeDelivery, setIncludeDelivery] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [acceptedBookings, setAcceptedBookings] = useState([]);
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    loadListing();
  }, [id]);

  const loadListing = async () => {
    const data = await getListingById(id);
    if (!data) { navigate('/home'); return; }
    setListing(data);

    const bookings = await getListingBookings(id);
    setAcceptedBookings(bookings);
  };

  if (!listing) return null;

  const deliveryCharge = includeDelivery ? 100 : 0;
  const costBreakdown = startDate && endDate
    ? calculateRentalCost(listing.pricePerDay, startDate, endDate, listing.deposit || 0, deliveryCharge)
    : null;

  const isDateOverlap = (start, end) => {
    if (!start || !end) return false;
    const selectedStart = new Date(start);
    const selectedEnd = new Date(end);

    for (let b of acceptedBookings) {
      const bStart = new Date(b.startDate);
      const bEnd = new Date(b.endDate);
      if (selectedStart <= bEnd && selectedEnd >= bStart) {
        return true;
      }
    }
    return false;
  };

  const handleDateChange = (type, value) => {
    setDateError('');
    if (type === 'start') {
      setStartDate(value);
      if (endDate && isDateOverlap(value, endDate)) {
        setDateError('This dress is already booked for the selected dates.');
      }
    } else {
      setEndDate(value);
      if (startDate && isDateOverlap(startDate, value)) {
        setDateError('This dress is already booked for the selected dates.');
      }
    }
  };

  const handleConfirmBooking = async () => {
    if (!startDate || !endDate || dateError) return;
    setLoading(true);
    try {
      const bookingData = {
        listingId: id,
        ownerId: listing.ownerId,
        renterId: user.uid,
        renterName: userData?.name || user.displayName || '',
        ownerName: listing.ownerName || '',
        startDate,
        endDate,
        amount: costBreakdown.rentalAmount,
        deposit: costBreakdown.deposit,
        deliveryCharge: costBreakdown.deliveryCharge,
        totalAmount: costBreakdown.totalAmount,
        listingTitle: listing.title,
        note: note.trim(),
        status: 'pending'
      };

      const bookingId = await createBooking(bookingData);

      // Notify owner
      await createNotification(listing.ownerId, {
        type: 'booking_request',
        message: `${userData?.name || 'Someone'} wants to rent "${listing.title}"`,
        bookingId,
        listingId: id,
      });

      // Send email (non-blocking)
      sendBookingConfirmation(
        { ...bookingData, id: bookingId },
        '', // owner email (would need to fetch)
        userData?.email || user.email,
        listing.title
      );

      setBooked(true);
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (booked) {
    return (
      <div className="booking-screen">
        <motion.div className="booking-success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="success-icon"><Check size={48} /></div>
          <h1>Booking Request Sent!</h1>
          <p>The owner has been notified. You will receive an update once they accept or decline your request.</p>
          <Button variant="primary" size="lg" onClick={() => navigate('/home')}>Back to Home</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="booking-screen">
      <div className="booking-header page-container">
        <button className="booking-back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <h1>Confirm Booking</h1>
      </div>

      <div className="booking-body page-container">
        {/* Listing Summary */}
        <div className="booking-listing-card">
          <img src={listing.images?.[0] || 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=200'} alt={listing.title} />
          <div>
            <h3>{listing.title}</h3>
            {listing.brand && <p className="booking-brand">{listing.brand}</p>}
            <p className="booking-price">{formatPrice(listing.pricePerDay)} <span>/day</span></p>
          </div>
        </div>

        {/* Date Selection */}
        <div className="booking-section">
          <h3><Calendar size={18} /> Select Dates</h3>
          {acceptedBookings.length > 0 && (
            <div className="booking-unavailable-dates">
              <p>Unavailable Dates:</p>
              <ul>
                {acceptedBookings.map(b => (
                  <li key={b.id}>{formatDate(b.startDate)} to {formatDate(b.endDate)}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="date-inputs">
            <div className="date-input-group">
              <label>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => handleDateChange('start', e.target.value)}
                min={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="date-input-group">
              <label>End Date</label>
              <input type="date" value={endDate} onChange={(e) => handleDateChange('end', e.target.value)}
                min={startDate || new Date().toISOString().split('T')[0]} />
            </div>
          </div>
          {dateError && <p className="booking-error-text" style={{ color: 'var(--danger)', fontSize: '0.875rem', marginTop: 8 }}>{dateError}</p>}
        </div>

        {/* Message for Owner */}
        <div className="booking-section">
          <h3>Message for Owner (Optional)</h3>
          <textarea 
            className="booking-note-input"
            placeholder="Hi, I'd like to rent this for a wedding event..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows="3"
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border-light)', background: 'var(--bg-secondary)', marginTop: 8, fontFamily: 'inherit' }}
          />
        </div>

        {/* Delivery Option */}
        {listing.deliveryAvailable && (
          <div className="booking-section">
            <div className="delivery-toggle" onClick={() => setIncludeDelivery(!includeDelivery)}>
              <div className="delivery-info">
                <Truck size={18} />
                <div>
                  <p>Home Delivery</p>
                  <span>₹100 delivery charge</span>
                </div>
              </div>
              <div className={`toggle-btn ${includeDelivery ? 'active' : ''}`}>
                <span className="toggle-knob" />
              </div>
            </div>
          </div>
        )}

        {/* Price Breakdown */}
        {costBreakdown && (
          <motion.div className="booking-section price-breakdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3>Price Breakdown</h3>
            <div className="breakdown-row">
              <span>Rent ({costBreakdown.days} {costBreakdown.days === 1 ? 'day' : 'days'})</span>
              <span>{formatPrice(costBreakdown.rentalAmount)}</span>
            </div>
            <div className="breakdown-row">
              <span>Security Deposit <Shield size={14} /></span>
              <span>{formatPrice(costBreakdown.deposit)}</span>
            </div>
            {includeDelivery && (
              <div className="breakdown-row">
                <span>Delivery</span>
                <span>{formatPrice(costBreakdown.deliveryCharge)}</span>
              </div>
            )}
            <div className="breakdown-total">
              <span>Total</span>
              <span>{formatPrice(costBreakdown.totalAmount)}</span>
            </div>
          </motion.div>
        )}

        <Button variant="primary" size="lg" fullWidth onClick={handleConfirmBooking}
          loading={loading} disabled={!startDate || !endDate || !!dateError}>
          Confirm Request — {costBreakdown ? formatPrice(costBreakdown.totalAmount) : 'Select dates'}
        </Button>
      </div>
    </div>
  );
}
