/**
 * Booking Screen
 * Two-column rental checkout flow adapted from Stitch RentalCheckout.html.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ShieldCheck, Truck, CheckCircle2, ArrowRight, Loader2, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getListingById } from '../services/listings';
import { createBooking, getListingBookings } from '../services/bookings';
import { sendBookingConfirmation } from '../services/email';
import { createNotification } from '../services/notifications';
import { formatPrice, calculateRentalCost, formatDate } from '../utils/formatters';
import { safeBack } from '../utils/nav';
import BrandMonogram from '../components/common/BrandMonogram';
import { PU_HANDOVER_SPOTS, PU_HOSTEL_GROUPS } from '../utils/trust';
import { VerificationGateCard, SafetyRulesCard, TermsAgreementField } from '../components/common/TrustComponents';
import './BookingScreen.css';

export default function BookingScreen() {
  const { id } = useParams();
  const { user, userData } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [note, setNote] = useState('');
  const [pickupBhawan, setPickupBhawan] = useState(location.state?.pickupSpot || 'Main Food Court');
  const [protectionFee, setProtectionFee] = useState(150);
  const [includeDelivery, setIncludeDelivery] = useState(false);
  const [deliveryHostel, setDeliveryHostel] = useState(userData?.hostel || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  if (!userData?.verified) {
    return (
      <div className="wx-checkout">
        <header className="wx-checkout-header">
          <div className="wx-checkout-header-inner">
            <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, `/listing/${id}`)}>
              <ChevronLeft size={18} />
              <span>Back to Piece</span>
            </button>
            <BrandMonogram size={28} />
            <span className="wx-checkout-secure">
              <ShieldCheck size={14} color="#856834" />
              <span>Campus Checkout</span>
            </span>
          </div>
        </header>
        <main className="wx-checkout-body">
          <VerificationGateCard
            title="ID Verification Required to Book"
            message="You can browse and save outfits freely. Complete Parul University Student ID Verification (Gold Shield) before sending a booking request for this outfit."
            onAction={() => navigate('/verify-student')}
            actionLabel={userData?.verificationStatus === 'pending' ? 'View Verification Status' : 'Verify Student ID'}
            secondaryAction={() => navigate(`/listing/${id}`)}
            secondaryLabel="Back to Outfit"
          />
        </main>
      </div>
    );
  }

  const deliveryCharge = includeDelivery ? 50 : 0;
  const rawBreakdown = startDate && endDate
    ? calculateRentalCost(listing.pricePerDay, startDate, endDate, listing.deposit || 0, deliveryCharge)
    : null;
  const costBreakdown = rawBreakdown
    ? {
        ...rawBreakdown,
        protectionFee,
        totalAmount: rawBreakdown.totalAmount + protectionFee,
      }
    : null;

  const isDateOverlap = (start, end) => {
    if (!start || !end) return false;
    const selectedStart = new Date(start);
    const selectedEnd = new Date(end);
    for (const b of acceptedBookings) {
      const bStart = new Date(b.startDate);
      const bEnd = new Date(b.endDate);
      if (selectedStart <= bEnd && selectedEnd >= bStart) return true;
    }
    return false;
  };

  const handleDateChange = (type, value) => {
    setDateError('');
    if (type === 'start') {
      setStartDate(value);
      if (endDate && isDateOverlap(value, endDate)) {
        setDateError('This piece is already booked for the selected dates.');
      }
    } else {
      setEndDate(value);
      if (startDate && isDateOverlap(startDate, value)) {
        setDateError('This piece is already booked for the selected dates.');
      }
    }
  };

  const handleConfirmBooking = async () => {
    if (!isOnline || !startDate || !endDate || dateError || !acceptedTerms) return;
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
        note: [
          `Campus Pickup: ${pickupBhawan}`,
          includeDelivery && deliveryHostel ? `Hostel Delivery: ${deliveryHostel}` : '',
          protectionFee > 0 ? 'Protection: Extra Damage Cover (+₹150)' : 'Protection: Standard Campus Care',
          note.trim(),
        ].filter(Boolean).join(' | '),
        termsAccepted: true,
        termsAcceptedAt: new Date().toISOString(),
        status: 'pending',
      };

      const bookingId = await createBooking(bookingData);

      await createNotification(listing.ownerId, {
        type: 'booking_request',
        message: `${userData?.name || 'Someone'} wants to rent "${listing.title}"`,
        bookingId,
        listingId: id,
      });

      sendBookingConfirmation(
        { ...bookingData, id: bookingId },
        '',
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
      <div className="wx-checkout">
        <div className="wx-checkout-body">
          <motion.div
            className="wx-checkout-success"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="wx-success-circle">
              <CheckCircle2 size={32} strokeWidth={1.5} />
            </div>
            <h1 className="wx-home-title" style={{ margin: 0 }}>Booking Request Sent</h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>
              The owner has been notified. You will receive an update once they accept or decline your request.
            </p>
            <button type="button" className="wx-pdp-btn-primary" style={{ marginTop: 8 }} onClick={() => navigate('/home')}>
              <span>Back to Home</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="wx-checkout">
      <header className="wx-checkout-header">
        <div className="wx-checkout-header-inner">
          <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, `/listing/${id}`)}>
            <ChevronLeft size={18} />
            <span>Back to Piece</span>
          </button>

          <BrandMonogram size={28} />

          <span className="wx-checkout-secure">
            <ShieldCheck size={14} color="#856834" />
            <span>Campus Checkout</span>
          </span>
        </div>
      </header>

      <main className="wx-checkout-body">
        <div className="wx-checkout-intro">
          <div>
            <p className="wx-home-eyebrow">Parul University · Hostel &amp; Campus Checkout</p>
            <h1 className="wx-home-title">Complete your campus rental</h1>
          </div>

          <div className="wx-checkout-steps">
            <span className="wx-checkout-step"><span className="wx-step-num">1</span> Hostel Pickup</span>
            <span>—</span>
            <span className="wx-checkout-step"><span className="wx-step-num">2</span> Protection</span>
            <span>—</span>
            <span className="wx-checkout-step"><span className="wx-step-num">3</span> Confirm</span>
          </div>
        </div>

        <div className="wx-checkout-grid">
          {/* Left Column */}
          <div className="wx-checkout-left">
            {/* Step 1: Dates */}
            <section className="wx-checkout-card">
              <div className="wx-checkout-card-title">
                <h2>1. Select Rental Dates</h2>
              </div>

              {acceptedBookings.length > 0 && (
                <div className="wx-unavail-box">
                  <strong>Already booked dates:</strong>
                  <ul>
                    {acceptedBookings.map((b) => (
                      <li key={b.id}>{formatDate(b.startDate)} – {formatDate(b.endDate)}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="wx-date-grid">
                <div className="wx-checkout-field">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => handleDateChange('start', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="wx-checkout-field">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => handleDateChange('end', e.target.value)}
                    min={startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {dateError && (
                <p style={{ margin: 0, fontSize: 13, color: '#BA1A1A' }}>{dateError}</p>
              )}
            </section>

            {/* Step 2: Hostel / Campus Handover */}
            <section className="wx-checkout-card">
              <div className="wx-checkout-card-title">
                <h2>2. Hostel &amp; Campus Handover</h2>
              </div>

              <div className="wx-checkout-field">
                <label>Preferred Campus Handover Point</label>
                <select value={pickupBhawan} onChange={(e) => setPickupBhawan(e.target.value)}>
                  {PU_HANDOVER_SPOTS.map((spot) => (
                    <option key={spot} value={spot}>{spot}</option>
                  ))}
                </select>
              </div>

              <div className="wx-checkout-note">
                <Building2 size={16} color="#856834" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  Handover at <strong>{pickupBhawan}</strong>. Show your PU ID during pickup for safe student-to-student exchange.
                </span>
              </div>

              {listing.deliveryAvailable && (
                <>
                  <div
                    className={`wx-delivery-row ${includeDelivery ? 'is-active' : ''}`}
                    onClick={() => setIncludeDelivery(!includeDelivery)}
                  >
                    <div className="wx-delivery-left">
                      <Truck size={18} color="#856834" />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>Hostel Delivery</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Direct hostel handover on campus · +₹50 extra (or free campus pickup)
                        </div>
                      </div>
                    </div>
                    <div className={`wx-switch ${includeDelivery ? 'is-on' : ''}`}>
                      <span className="wx-switch-knob" />
                    </div>
                  </div>

                  {includeDelivery && (
                    <div className="wx-checkout-field">
                      <label>Select Your Hostel for Delivery</label>
                      <select
                        value={deliveryHostel}
                        onChange={(e) => setDeliveryHostel(e.target.value)}
                      >
                        <option value="">Choose Parul University hostel</option>
                        {PU_HOSTEL_GROUPS.map((group) => (
                          <optgroup key={group.label} label={group.label}>
                            {group.options.map((h) => (
                              <option key={h} value={h}>{h}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Step 3: Campus Care & Protection */}
            <section className="wx-checkout-card">
              <div className="wx-checkout-card-title">
                <h2>3. Campus Care &amp; Protection</h2>
              </div>
              <div className="wx-protection-grid">
                <button
                  type="button"
                  className={`wx-protection-card ${protectionFee === 0 ? 'is-active' : ''}`}
                  onClick={() => setProtectionFee(0)}
                >
                  <strong>Standard Campus Care</strong>
                  <span>Normal wear included · ₹0</span>
                </button>
                <button
                  type="button"
                  className={`wx-protection-card ${protectionFee === 150 ? 'is-active' : ''}`}
                  onClick={() => setProtectionFee(150)}
                >
                  <strong>Extra Damage Cover</strong>
                  <span>Optional extra cover · +₹150</span>
                </button>
              </div>
            </section>

            {/* Step 4: Note */}
            <section className="wx-checkout-card">
              <div className="wx-checkout-card-title">
                <h2>4. Note for Owner (Optional)</h2>
              </div>
              <div className="wx-checkout-field">
                <textarea
                  rows={3}
                  placeholder="Hi, I'd like to rent this for PU Ethnic Day / Dhoom..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </section>
          </div>

          {/* Right Summary Card */}
          <aside className="wx-summary-card">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: 0 }}>
              Order Summary
            </h2>

            <div className="wx-summary-item">
              <img
                src={listing.images?.[0] || 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=200'}
                alt={listing.title}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {listing.brand && <span className="wx-home-eyebrow" style={{ margin: 0 }}>{listing.brand}</span>}
                <strong style={{ fontSize: 15, fontWeight: 500 }}>{listing.title}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {formatPrice(listing.pricePerDay)} / day
                </span>
              </div>
            </div>

            {costBreakdown ? (
              <div className="wx-summary-rows">
                <div className="wx-summary-row">
                  <span>Rental ({costBreakdown.days} {costBreakdown.days === 1 ? 'day' : 'days'})</span>
                  <strong>{formatPrice(costBreakdown.rentalAmount)}</strong>
                </div>
                <div className="wx-summary-row">
                  <span>Security Deposit (refundable)</span>
                  <strong>{formatPrice(costBreakdown.deposit)}</strong>
                </div>
                {protectionFee > 0 && (
                  <div className="wx-summary-row">
                    <span>Extra Damage Cover</span>
                    <strong>{formatPrice(protectionFee)}</strong>
                  </div>
                )}
                <div className="wx-summary-row">
                  <span>Campus Handover</span>
                  <strong style={{ color: 'var(--accent-gold-dark)' }}>Free</strong>
                </div>
                {includeDelivery && (
                  <div className="wx-summary-row">
                    <span>Hostel Delivery</span>
                    <strong>{formatPrice(costBreakdown.deliveryCharge)}</strong>
                  </div>
                )}
                <div className="wx-summary-total">
                  <span>Total</span>
                  <span>{formatPrice(costBreakdown.totalAmount)}</span>
                </div>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                Select start and end dates to calculate your rental total.
              </p>
            )}

            <TermsAgreementField
              mode="renter"
              checked={acceptedTerms}
              onChange={setAcceptedTerms}
            />

            {!isOnline && (
              <div className="wx-offline-inline-note" role="status">
                You&apos;re offline. Reconnect to send your booking request.
              </div>
            )}

            <button
              type="button"
              className="wx-pdp-btn-primary"
              onClick={handleConfirmBooking}
              disabled={!isOnline || loading || !startDate || !endDate || !!dateError || !acceptedTerms}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" />
                  <span>Sending Request...</span>
                </>
              ) : (
                <>
                  <span>{costBreakdown ? `Confirm Request · ${formatPrice(costBreakdown.totalAmount)}` : 'Select dates'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <div className="wx-checkout-note">
              <ShieldCheck size={16} color="#856834" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>You won&apos;t be charged until the owner accepts your booking request.</span>
            </div>

            <SafetyRulesCard compact />
          </aside>
        </div>
      </main>
    </div>
  );
}
