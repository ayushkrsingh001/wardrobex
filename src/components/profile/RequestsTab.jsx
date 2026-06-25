import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Calendar, MessageSquare, IndianRupee } from 'lucide-react';
import { getUserBookings, updateBookingStatus } from '../../services/bookings';
import { createNotification } from '../../services/notifications';
import { createAutoBookingChat } from '../../services/chat';
import { updateListing } from '../../services/listings';
import { formatDate, formatPrice } from '../../utils/formatters';
import Button from '../common/Button';
import './RequestsTab.css';

export default function RequestsTab({ userId }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('pending');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadBookings();
  }, [userId]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await getUserBookings(userId, 'owner');
      setBookings(data);
    } catch (error) {
      console.error('Error loading booking requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (booking, newStatus) => {
    setProcessingId(booking.id);
    try {
      await updateBookingStatus(booking.id, newStatus);
      
      // Update local state
      setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: newStatus } : b));

      if (newStatus === 'accepted') {
        try {
          await createAutoBookingChat(booking, booking.listingTitle);
          // Notify owner locally via a system notification
          await createNotification(booking.ownerId, {
            type: 'chat_created',
            title: 'Chat Opened',
            message: `The renter has joined the conversation for ${booking.listingTitle}`,
            bookingId: booking.id,
            listingId: booking.listingId
          });
          // Also change the notification message for the renter
        } catch (e) {
          console.error('Failed to create chat:', e);
        }
      }

      // Notify renter
      const title = newStatus === 'accepted' ? 'Booking Accepted 🎉' : 'Booking Declined ❌';
      const message = newStatus === 'accepted' 
        ? `Your booking for ${booking.listingTitle} has been accepted. You can now chat with the seller.`
        : `Unfortunately your booking request for ${booking.listingTitle} has been declined.`;
        
      await createNotification(booking.renterId, {
        type: `booking_${newStatus}`,
        title,
        message,
        bookingId: booking.id,
        listingId: booking.listingId
      });

    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update booking status.');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredBookings = bookings.filter(b => b.status === activeFilter);

  const filters = ['pending', 'accepted', 'rejected', 'completed'];

  if (loading) {
    return <div className="requests-loading">Loading requests...</div>;
  }

  return (
    <div className="requests-tab">
      <div className="requests-filters">
        {filters.map(f => (
          <button 
            key={f} 
            className={`filter-chip ${activeFilter === f ? 'active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="filter-count">
              {bookings.filter(b => b.status === f).length}
            </span>
          </button>
        ))}
      </div>

      <div className="requests-list">
        <AnimatePresence>
          {filteredBookings.length > 0 ? filteredBookings.map(booking => (
            <motion.div 
              key={booking.id}
              className="request-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="request-header">
                <div>
                  <h3 className="request-title">{booking.listingTitle}</h3>
                  <p className="request-renter">Requested by <strong>{booking.renterName}</strong></p>
                </div>
                <div className={`status-badge status-${booking.status}`}>
                  {booking.status.toUpperCase()}
                </div>
              </div>

              <div className="request-details">
                <div className="detail-item">
                  <Calendar size={16} />
                  <span>{formatDate(booking.startDate)} — {formatDate(booking.endDate)}</span>
                </div>
                <div className="detail-item">
                  <IndianRupee size={16} />
                  <span>Rent: {formatPrice(booking.amount)} • Deposit: {formatPrice(booking.deposit)}</span>
                </div>
                {booking.note && (
                  <div className="detail-note">
                    <MessageSquare size={16} />
                    <p>"{booking.note}"</p>
                  </div>
                )}
              </div>

              {booking.status === 'pending' && (
                <div className="request-actions">
                  <Button 
                    variant="outline" 
                    onClick={() => handleStatusUpdate(booking, 'rejected')}
                    disabled={processingId === booking.id}
                  >
                    Reject
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={() => handleStatusUpdate(booking, 'accepted')}
                    loading={processingId === booking.id}
                  >
                    Accept Booking
                  </Button>
                </div>
              )}
            </motion.div>
          )) : (
            <div className="empty-requests">
              <p>No {activeFilter} requests found.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
