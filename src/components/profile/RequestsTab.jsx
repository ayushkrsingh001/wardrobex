import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MessageSquare, IndianRupee, QrCode, Star, CheckCircle2 } from 'lucide-react';
import { SILK_SPRING } from '../../utils/motion';
import { getUserBookings, updateBookingStatus, updateBookingHandover } from '../../services/bookings';
import { createNotification } from '../../services/notifications';
import { createAutoBookingChat } from '../../services/chat';
import { getBookingReviews } from '../../services/trust';
import { generateHandoverPin, extractPickupPoint } from '../../utils/trust';
import { formatDate, formatPrice } from '../../utils/formatters';
import { HandoverFlowModal, TwoWayReviewModal } from '../common/TrustComponents';
import Button from '../common/Button';
import './RequestsTab.css';

export default function RequestsTab({ userId, userName = '' }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('pending');
  const [processingId, setProcessingId] = useState(null);
  const [handoverBooking, setHandoverBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewedIds, setReviewedIds] = useState(new Set());

  useEffect(() => {
    loadBookings();
  }, [userId]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await getUserBookings(userId, 'owner');
      setBookings(data);

      const completed = data.filter((b) => ['completed', 'returned'].includes((b.status || '').toLowerCase()));
      const reviewed = new Set();
      await Promise.all(
        completed.map(async (b) => {
          const revs = await getBookingReviews(b.id);
          if (revs.some((r) => r.reviewerId === userId)) reviewed.add(b.id);
        })
      );
      setReviewedIds(reviewed);
    } catch (error) {
      console.error('Error loading booking requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (booking, newStatus) => {
    setProcessingId(booking.id);
    try {
      let extraUpdates = {};
      if (newStatus === 'accepted') {
        extraUpdates = {
          status: 'accepted',
          pickupPin: booking.pickupPin || generateHandoverPin(),
          returnPin: booking.returnPin || generateHandoverPin(),
        };
        await updateBookingHandover(booking.id, extraUpdates);
      } else {
        await updateBookingStatus(booking.id, newStatus);
        extraUpdates = { status: newStatus };
      }

      const updatedBooking = { ...booking, ...extraUpdates };
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? updatedBooking : b)));

      if (newStatus === 'accepted') {
        try {
          await createAutoBookingChat(updatedBooking, booking.listingTitle);
          await createNotification(booking.ownerId, {
            type: 'chat_created',
            title: 'Chat Opened',
            message: `Handover chat & 4-digit PINs created for ${booking.listingTitle}`,
            bookingId: booking.id,
            listingId: booking.listingId,
          });
        } catch (e) {
          console.error('Failed to create chat:', e);
        }
      }

      const title = newStatus === 'accepted' ? 'Booking Accepted 🎉' : 'Booking Declined ❌';
      const message =
        newStatus === 'accepted'
          ? `Your booking for ${booking.listingTitle} is accepted! Open Handover Pass to confirm pickup with the 4-digit PIN.`
          : `Unfortunately your booking request for ${booking.listingTitle} has been declined.`;

      await createNotification(booking.renterId, {
        type: `booking_${newStatus}`,
        title,
        message,
        bookingId: booking.id,
        listingId: booking.listingId,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update booking status.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleBookingUpdated = (updated) => {
    setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setHandoverBooking(updated);
  };

  const filteredBookings = bookings.filter((b) => (b.status || '').toLowerCase() === activeFilter);
  const filters = ['pending', 'accepted', 'active', 'completed', 'rejected'];

  if (loading) {
    return <div className="requests-loading">Loading requests...</div>;
  }

  return (
    <div className="requests-tab">
      <div className="requests-filters">
        {filters.map((f) => {
          const isActive = activeFilter === f;
          return (
            <button
              key={f}
              type="button"
              className={`filter-chip ${isActive ? 'active' : ''}`}
              onClick={() => setActiveFilter(f)}
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {isActive && (
                <motion.span
                  layoutId="requests-filter-pill"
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
              <span style={{ position: 'relative', zIndex: 1 }}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </span>
              <span className="filter-count" style={{ position: 'relative', zIndex: 1 }}>
                {bookings.filter((b) => (b.status || '').toLowerCase() === f).length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="requests-list">
        <AnimatePresence>
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking) => {
              const status = (booking.status || '').toLowerCase();
              const isCompleted = status === 'completed' || status === 'returned';
              const hasReviewed = reviewedIds.has(booking.id);

              return (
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
                      <p className="request-renter">
                        Requested by <strong>{booking.renterName}</strong> · {extractPickupPoint(booking.note)}
                      </p>
                    </div>
                    <div className={`status-badge status-${status}`}>
                      {status.toUpperCase()}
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
                        <p>&ldquo;{booking.note}&rdquo;</p>
                      </div>
                    )}
                  </div>

                  {status === 'pending' && (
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
                        Accept &amp; Generate PIN
                      </Button>
                    </div>
                  )}

                  {(status === 'accepted' || status === 'active' || isCompleted) && (
                    <div className="request-actions" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <button
                        type="button"
                        className="wx-booking-btn-secondary"
                        onClick={() => setHandoverBooking(booking)}
                      >
                        <QrCode size={14} />
                        <span>
                          {status === 'accepted'
                            ? 'Pickup PIN & Photos'
                            : status === 'active'
                            ? 'Verify Return PIN'
                            : 'View Handover Photos'}
                        </span>
                      </button>

                      {isCompleted && (
                        hasReviewed ? (
                          <span className="wx-trust-badge wx-trust-badge--gold">
                            <CheckCircle2 size={12} />
                            <span>Renter Rated</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="wx-apply-btn"
                            onClick={() => setReviewBooking(booking)}
                          >
                            <Star size={13} style={{ marginRight: 4 }} />
                            <span>Rate Renter</span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })
          ) : (
            <div className="empty-requests">
              <p>No {activeFilter} requests found.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <HandoverFlowModal
        booking={handoverBooking}
        role="owner"
        onClose={() => setHandoverBooking(null)}
        onUpdated={handleBookingUpdated}
      />

      <TwoWayReviewModal
        booking={reviewBooking}
        role="owner"
        userId={userId}
        userName={userName}
        onClose={() => setReviewBooking(null)}
        onSubmitted={(id) => {
          setReviewedIds((prev) => new Set(prev).add(id));
        }}
      />
    </div>
  );
}
