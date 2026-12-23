/**
 * Reusable Campus Trust UI Components
 * - TrustBadge (Email Verified / ID Verified / Top Campus Lender)
 * - SafetyRulesCard (PU public handover spots & emergency rules)
 * - ReportUserModal (Report & Block)
 * - HandoverFlowModal (4-digit Pickup/Return PIN + Before/After Photos)
 * - TwoWayReviewModal (Multi-metric post-completion reviews)
 * - VerificationGateCard (Clear gate for unverified users on booking/listing)
 */
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { modalBackdrop, modalPanel } from '../../utils/motion';

function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
import {
  Shield, ShieldCheck, Award, AlertTriangle, X, Flag, Ban,
  QrCode, Camera, CheckCircle2, MapPin, Calendar, Star, Lock, Loader2, HelpCircle
} from 'lucide-react';
import {
  getTrustTier,
  HANDOVER_SAFETY_RULES,
  REPORT_REASONS,
  RENTER_TERMS,
  LENDER_TERMS,
  extractPickupPoint,
  generateHandoverPin,
  getHandoverPassCode,
} from '../../utils/trust';
import {
  submitReport,
  blockUser,
  unblockUser,
  submitTwoWayReview,
} from '../../services/trust';
import {
  addBookingConditionPhotos,
  updateBookingHandover,
  markRentalCompletedStats,
} from '../../services/bookings';
import { uploadMultipleImages } from '../../services/cloudinary';
import { formatDate, formatPrice } from '../../utils/formatters';
import './TrustComponents.css';

export function TrustBadge({ userData, completedRentals, rating, compact = false }) {
  const tier = getTrustTier(userData, { completedRentals, rating });
  const Icon = tier.tone === 'top' ? Award : tier.tone === 'gold' ? ShieldCheck : Shield;

  return (
    <span
      className={`wx-trust-badge wx-trust-badge--${tier.tone} ${compact ? 'is-compact' : ''}`}
      title={tier.description}
    >
      <Icon size={compact ? 11 : 13} />
      <span>{compact ? tier.shortLabel : tier.label}</span>
    </span>
  );
}

export function SafetyRulesCard({ compact = false }) {
  return (
    <div className={`wx-safety-card ${compact ? 'is-compact' : ''}`}>
      <div className="wx-safety-head">
        <ShieldCheck size={16} color="var(--accent-gold-dark)" />
        <span>Campus Handover Safety Rules</span>
      </div>
      <ul className="wx-safety-list">
        {HANDOVER_SAFETY_RULES.slice(0, compact ? 3 : HANDOVER_SAFETY_RULES.length).map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="wx-safety-support">
        <HelpCircle size={13} />
        <span>Need help during handover? Use Report Student or contact PU Campus Support via Settings.</span>
      </div>
    </div>
  );
}

export function VerificationGateCard({
  title = 'ID Verification Required',
  message = 'You can browse and save outfits with Email Verified status. To rent high-value outfits or publish a listing, complete Parul University Student ID verification.',
  onAction,
  actionLabel = 'Go to Verification Settings',
  secondaryAction,
  secondaryLabel = 'Back to Explore',
}) {
  return (
    <section className="wx-verify-gate">
      <div className="wx-verify-gate-icon">
        <Lock size={26} strokeWidth={1.5} />
      </div>
      <div className="wx-trust-badge wx-trust-badge--basic">
        <Shield size={12} />
        <span>Current Tier: Email Verified (Basic)</span>
      </div>
      <h2>{title}</h2>
      <p>{message}</p>

      <div className="wx-verify-tier-row">
        <div className="wx-verify-tier-item is-current">
          <Shield size={15} />
          <div>
            <strong>Email Verified</strong>
            <span>Browse &amp; wishlist</span>
          </div>
        </div>
        <div className="wx-verify-tier-item">
          <ShieldCheck size={15} color="var(--accent-gold-dark)" />
          <div>
            <strong>ID Verified</strong>
            <span>Rent &amp; list outfits</span>
          </div>
        </div>
        <div className="wx-verify-tier-item">
          <Award size={15} color="var(--accent-gold-dark)" />
          <div>
            <strong>Top Lender</strong>
            <span>5+ rentals &amp; 4.5★+</span>
          </div>
        </div>
      </div>

      <div className="wx-verify-gate-actions">
        {secondaryAction && (
          <button type="button" className="wx-trust-btn-ghost" onClick={secondaryAction}>
            {secondaryLabel}
          </button>
        )}
        {onAction && (
          <button type="button" className="wx-trust-btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </div>
    </section>
  );
}

export function ReportUserModal({
  open,
  onClose,
  reporterId,
  reporterName,
  targetUserId,
  targetName = 'Student',
  bookingId,
  chatId,
  listingId,
  isBlocked = false,
  onBlockChanged,
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [blockLoading, setBlockLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useBodyScrollLock(Boolean(open));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await submitReport({
        reporterId,
        reporterName,
        targetUserId,
        targetName,
        bookingId,
        chatId,
        listingId,
        reason,
        details,
      });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBlock = async () => {
    setBlockLoading(true);
    setError('');
    try {
      if (isBlocked) {
        await unblockUser(reporterId, targetUserId);
      } else {
        await blockUser(reporterId, targetUserId);
      }
      onBlockChanged?.(!isBlocked);
    } catch (err) {
      setError(err.message || 'Failed to update block status.');
    } finally {
      setBlockLoading(false);
    }
  };

  const handleClose = () => {
    setDone(false);
    setDetails('');
    setError('');
    onClose();
  };

  if (!open) return null;

  return createPortal(
    <motion.div
      className="wx-trust-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Report or Block Student"
      onClick={handleClose}
      variants={modalBackdrop}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        className="wx-trust-modal"
        onClick={(e) => e.stopPropagation()}
        variants={modalPanel}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="wx-trust-modal-head">
          <span className="wx-trust-eyebrow">Campus Safety &amp; Support</span>
          <button type="button" className="wx-trust-close" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div className="wx-trust-done">
            <CheckCircle2 size={36} color="var(--accent-gold-dark)" />
            <h3>Report Submitted</h3>
            <p>
              Our campus moderation team received your report about {targetName}. Stay safe and keep meetups at public PU food courts.
            </p>
            <button type="button" className="wx-trust-btn-primary" onClick={handleClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="wx-trust-form">
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 22 }}>
              Report {targetName}
            </h3>
            <p className="wx-trust-sub">
              Reports are private and reviewed for campus safety. You can also block this student to stop future chats.
            </p>

            <label className="wx-trust-field">
              <span>Reason</span>
              <select value={reason} onChange={(e) => setReason(e.target.value)}>
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>

            <label className="wx-trust-field">
              <span>Details (optional)</span>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share handover spot, time, or issue details..."
              />
            </label>

            {error && <div className="wx-trust-error">{error}</div>}

            <button type="submit" className="wx-trust-btn-primary" disabled={submitting}>
              {submitting ? <Loader2 size={15} className="wx-login-spinner" /> : <Flag size={15} />}
              <span>{submitting ? 'Submitting...' : 'Submit Report'}</span>
            </button>

            <div className="wx-trust-divider" />

            <button
              type="button"
              className="wx-trust-btn-danger-outline"
              onClick={handleToggleBlock}
              disabled={blockLoading}
            >
              <Ban size={15} />
              <span>
                {blockLoading
                  ? 'Updating...'
                  : isBlocked
                  ? `Unblock ${targetName}`
                  : `Block ${targetName}`}
              </span>
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>,
    document.body
  );
}

export function HandoverFlowModal({ booking, role, onClose, onUpdated }) {
  const [pinInput, setPinInput] = useState('');
  const [uploadingPhase, setUploadingPhase] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  useBodyScrollLock(Boolean(booking));

  if (!booking) return null;

  const status = (booking.status || 'pending').toLowerCase();
  const pickupPoint = extractPickupPoint(booking.note);
  const passCode = getHandoverPassCode(booking.id);
  const pickupPhotos = booking.pickupPhotos || [];
  const returnPhotos = booking.returnPhotos || [];

  const isPickupPhase = status === 'accepted' || status === 'confirmed';
  const isReturnPhase = status === 'active';
  const isDonePhase = status === 'completed' || status === 'returned';

  // Ensure owner has a real PIN persisted when viewing accepted booking without one
  const handleEnsurePins = async () => {
    setError('');
    try {
      const updates = {};
      if (!booking.pickupPin) updates.pickupPin = generateHandoverPin();
      if (!booking.returnPin) updates.returnPin = generateHandoverPin();
      if (Object.keys(updates).length > 0) {
        await updateBookingHandover(booking.id, updates);
        onUpdated?.({ ...booking, ...updates });
      }
    } catch (err) {
      setError(err.message || 'Could not generate handover PIN.');
    }
  };

  const handlePhotoUpload = async (phase, e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (files.length === 0) return;
    setUploadingPhase(phase);
    setError('');
    setSuccessMsg('');
    try {
      const urls = await uploadMultipleImages(files);
      await addBookingConditionPhotos(booking.id, phase, urls);
      const field = phase === 'return' ? 'returnPhotos' : 'pickupPhotos';
      const next = { ...booking, [field]: [...(booking[field] || []), ...urls] };
      onUpdated?.(next);
      setSuccessMsg(`Saved ${urls.length} ${phase} condition photo${urls.length > 1 ? 's' : ''}.`);
    } catch (err) {
      setError(err.message || 'Failed to upload condition photos.');
    } finally {
      setUploadingPhase(null);
      e.target.value = '';
    }
  };

  const handleConfirmPin = async () => {
    setError('');
    setSuccessMsg('');
    const expected = isPickupPhase ? booking.pickupPin : booking.returnPin;
    if (!expected) {
      setError('Handover PIN has not been generated yet by the lender.');
      return;
    }
    if (pinInput.trim() !== String(expected).trim()) {
      setError('Incorrect 4-digit PIN. Please verify face-to-face at the campus spot.');
      return;
    }

    setConfirming(true);
    try {
      if (isPickupPhase) {
        const updates = {
          status: 'active',
          pickupConfirmedAt: new Date().toISOString(),
        };
        await updateBookingHandover(booking.id, updates);
        onUpdated?.({ ...booking, ...updates });
        setPinInput('');
        setSuccessMsg('Pickup confirmed! Rental is now ACTIVE.');
      } else if (isReturnPhase) {
        const updates = {
          status: 'completed',
          returnConfirmedAt: new Date().toISOString(),
        };
        await updateBookingHandover(booking.id, updates);
        await markRentalCompletedStats(booking.renterId, booking.ownerId);
        onUpdated?.({ ...booking, ...updates });
        setPinInput('');
        setSuccessMsg('Return confirmed! Rental COMPLETED — both parties can now rate.');
      }
    } catch (err) {
      setError(err.message || 'Could not confirm handover PIN.');
    } finally {
      setConfirming(false);
    }
  };

  const showOwnerPickupPin = role === 'owner' && isPickupPhase;
  const showRenterReturnPin = role === 'renter' && isReturnPhase;
  const canConfirmPickup = role === 'renter' && isPickupPhase;
  const canConfirmReturn = role === 'owner' && isReturnPhase;

  return createPortal(
    <motion.div
      className="wx-trust-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Campus Handover Pass"
      onClick={onClose}
      variants={modalBackdrop}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        className="wx-trust-modal wx-trust-modal--wide"
        onClick={(e) => e.stopPropagation()}
        variants={modalPanel}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="wx-trust-modal-head">
          <span className="wx-trust-eyebrow">PU Campus Handover Pass</span>
          <button type="button" className="wx-trust-close" onClick={onClose} aria-label="Close pass">
            <X size={18} />
          </button>
        </div>

        <div className="wx-handover-code-card">
          <QrCode size={30} strokeWidth={1.5} color="var(--accent-gold-dark)" />
          <div className="wx-handover-code">{passCode}</div>
          <span className="wx-thread-tag" style={{ textTransform: 'uppercase' }}>{status}</span>
        </div>

        <div className="wx-handover-summary">
          <strong>{booking.listingTitle || 'Campus Outfit Rental'}</strong>
          <div className="wx-handover-meta-row">
            <span><MapPin size={13} /> {pickupPoint}</span>
            {booking.startDate && booking.endDate && (
              <span><Calendar size={13} /> {formatDate(booking.startDate)} – {formatDate(booking.endDate)}</span>
            )}
            <span><ShieldCheck size={13} /> Deposit: {formatPrice(booking.deposit || 0)}</span>
          </div>
        </div>

        {/* 4-Digit PIN Section */}
        {isPickupPhase && (
          <div className="wx-pin-box">
            <div className="wx-pin-title">Step 1 · 4-Digit Pickup PIN</div>
            {showOwnerPickupPin ? (
              booking.pickupPin ? (
                <>
                  <div className="wx-pin-display">{booking.pickupPin}</div>
                  <p className="wx-pin-note">
                    Share this PIN with the renter at <strong>{pickupPoint}</strong> only after inspecting ID &amp; uploading before-pickup photos.
                  </p>
                </>
              ) : (
                <button type="button" className="wx-trust-btn-primary" onClick={handleEnsurePins}>
                  Generate 4-Digit Handover PINs
                </button>
              )
            ) : canConfirmPickup ? (
              <>
                <p className="wx-pin-note">
                  Enter the 4-digit Pickup PIN from the lender at <strong>{pickupPoint}</strong> to mark the rental <strong>Active</strong>.
                </p>
                <div className="wx-pin-input-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="4-digit PIN"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  />
                  <button
                    type="button"
                    className="wx-trust-btn-primary"
                    onClick={handleConfirmPin}
                    disabled={pinInput.length !== 4 || confirming}
                  >
                    {confirming ? 'Checking...' : 'Confirm Pickup'}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {isReturnPhase && (
          <div className="wx-pin-box">
            <div className="wx-pin-title">Step 2 · 4-Digit Return PIN</div>
            {showRenterReturnPin ? (
              <>
                <div className="wx-pin-display">{booking.returnPin || '----'}</div>
                <p className="wx-pin-note">
                  Share this PIN with the lender at <strong>{pickupPoint}</strong> once they inspect the returned outfit &amp; confirm condition.
                </p>
              </>
            ) : canConfirmReturn ? (
              <>
                <p className="wx-pin-note">
                  Inspect the outfit, upload after-return photos below, then enter the renter’s 4-digit Return PIN to mark <strong>Completed</strong>.
                </p>
                <div className="wx-pin-input-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="4-digit PIN"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  />
                  <button
                    type="button"
                    className="wx-trust-btn-primary"
                    onClick={handleConfirmPin}
                    disabled={pinInput.length !== 4 || confirming}
                  >
                    {confirming ? 'Checking...' : 'Confirm Return'}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Before / After Outfit Photos */}
        <div className="wx-photos-section">
          <div className="wx-photo-phase">
            <div className="wx-photo-phase-head">
              <span>Before-Pickup Photos ({pickupPhotos.length})</span>
              {(isPickupPhase || isReturnPhase) && (
                <label className="wx-photo-upload-btn">
                  {uploadingPhase === 'pickup' ? <Loader2 size={13} className="wx-login-spinner" /> : <Camera size={13} />}
                  <span>{uploadingPhase === 'pickup' ? 'Uploading...' : 'Add Photos'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => handlePhotoUpload('pickup', e)}
                    disabled={uploadingPhase !== null}
                  />
                </label>
              )}
            </div>
            {pickupPhotos.length > 0 ? (
              <div className="wx-cond-photo-grid">
                {pickupPhotos.map((url, idx) => (
                  <a key={idx} href={url} target="_blank" rel="noreferrer">
                    <img src={url} alt={`Pickup condition ${idx + 1}`} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="wx-pin-note">No pickup photos yet. Snap 2–3 clear photos before handing over to prevent disputes.</p>
            )}
          </div>

          {(isReturnPhase || isDonePhase || returnPhotos.length > 0) && (
            <div className="wx-photo-phase">
              <div className="wx-photo-phase-head">
                <span>After-Return Photos ({returnPhotos.length})</span>
                {isReturnPhase && (
                  <label className="wx-photo-upload-btn">
                    {uploadingPhase === 'return' ? <Loader2 size={13} className="wx-login-spinner" /> : <Camera size={13} />}
                    <span>{uploadingPhase === 'return' ? 'Uploading...' : 'Add Photos'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={(e) => handlePhotoUpload('return', e)}
                      disabled={uploadingPhase !== null}
                    />
                  </label>
                )}
              </div>
              {returnPhotos.length > 0 ? (
                <div className="wx-cond-photo-grid">
                  {returnPhotos.map((url, idx) => (
                    <a key={idx} href={url} target="_blank" rel="noreferrer">
                      <img src={url} alt={`Return condition ${idx + 1}`} />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="wx-pin-note">No return photos yet. Upload outfit condition photos at return handover.</p>
              )}
            </div>
          )}
        </div>

        {status === 'pending' && (
          <div className="wx-pin-box">
            <div className="wx-pin-title">Awaiting Lender Approval</div>
            <p className="wx-pin-note">
              Once the lender accepts your booking, your 4-digit Pickup &amp; Return PINs will appear here.
            </p>
          </div>
        )}

        {error && <div className="wx-trust-error">{error}</div>}
        {successMsg && (
          <div className="wx-trust-success">
            <CheckCircle2 size={15} />
            <span>{successMsg}</span>
          </div>
        )}

        <SafetyRulesCard compact />
      </motion.div>
    </motion.div>,
    document.body
  );
}

export function TwoWayReviewModal({ booking, role, userId, userName, onClose, onSubmitted }) {
  const isRenter = role === 'renter';
  const targetUserId = isRenter ? booking?.ownerId : booking?.renterId;
  const targetName = isRenter ? (booking?.ownerName || 'Lender') : (booking?.renterName || 'Renter');

  const metricDefs = isRenter
    ? [
        { key: 'outfitCondition', label: 'Outfit Condition' },
        { key: 'punctuality', label: 'Punctuality' },
        { key: 'depositSpeed', label: 'Deposit Return Speed' },
      ]
    : [
        { key: 'outfitCondition', label: 'Outfit Care & Return Condition' },
        { key: 'punctuality', label: 'Punctuality' },
        { key: 'communication', label: 'Communication' },
      ];

  const [overall, setOverall] = useState(5);
  const [metrics, setMetrics] = useState({
    outfitCondition: 5,
    punctuality: 5,
    depositSpeed: 5,
    communication: 5,
  });
  useBodyScrollLock(Boolean(booking));
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const selectedMetrics = {};
      metricDefs.forEach((m) => { selectedMetrics[m.key] = metrics[m.key]; });
      await submitTwoWayReview({
        bookingId: booking.id,
        listingId: booking.listingId,
        listingTitle: booking.listingTitle,
        reviewerId: userId,
        reviewerName: userName,
        targetUserId,
        role,
        overallRating: overall,
        metrics: selectedMetrics,
        comment,
      });
      onSubmitted?.(booking.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <motion.div
      className="wx-trust-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Rate Completed Rental"
      onClick={onClose}
      variants={modalBackdrop}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        className="wx-trust-modal"
        onClick={(e) => e.stopPropagation()}
        variants={modalPanel}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="wx-trust-modal-head">
          <span className="wx-trust-eyebrow">Two-Way Campus Review</span>
          <button type="button" className="wx-trust-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="wx-trust-form">
          <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 22 }}>
            Rate {targetName}
          </h3>
          <p className="wx-trust-sub">
            {booking.listingTitle} · Completed booking verified review
          </p>

          <div className="wx-rating-group">
            <span>Overall Rating</span>
            <div className="wx-star-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="wx-star-btn"
                  onClick={() => setOverall(n)}
                  aria-label={`${n} stars`}
                >
                  <Star size={24} fill={n <= overall ? '#C9A96E' : 'none'} stroke="#C9A96E" />
                </button>
              ))}
            </div>
          </div>

          {metricDefs.map((m) => (
            <div key={m.key} className="wx-metric-row">
              <span>{m.label}</span>
              <div className="wx-star-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="wx-star-btn"
                    onClick={() => setMetrics({ ...metrics, [m.key]: n })}
                    aria-label={`${m.label} ${n} stars`}
                  >
                    <Star size={16} fill={n <= metrics[m.key] ? '#C9A96E' : 'none'} stroke="#C9A96E" />
                  </button>
                ))}
              </div>
            </div>
          ))}

          <label className="wx-trust-field">
            <span>Comment (optional)</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share how your handover with ${targetName} went...`}
            />
          </label>

          {error && <div className="wx-trust-error">{error}</div>}

          <button type="submit" className="wx-trust-btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Verified Review'}
          </button>
        </form>
      </motion.div>
    </motion.div>,
    document.body
  );
}

export function ReportNoticeBanner({ targetName }) {
  return (
    <div className="wx-blocked-banner">
      <AlertTriangle size={15} />
      <span>You have blocked {targetName || 'this student'}. Unblock from Safety Options to interact again.</span>
    </div>
  );
}

/**
 * Terms & Conditions Checkbox + Liquid Glass Reader Modal
 * mode: 'renter' (booking checkout) | 'lender' (publishing listing)
 */
export function TermsAgreementField({ mode = 'renter', checked, onChange }) {
  const [open, setOpen] = useState(false);
  const isRenter = mode === 'renter';
  const items = isRenter ? RENTER_TERMS : LENDER_TERMS;
  const heading = isRenter ? 'Rental Terms & Conditions' : 'Lending Terms & Conditions';

  return (
    <>
      <div className={`wx-terms-box ${checked ? 'is-checked' : ''}`}>
        <label className="wx-terms-label">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="wx-terms-checkbox"
          />
          <span className="wx-terms-text">
            I agree to the{' '}
            <button
              type="button"
              className="wx-terms-link"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(true);
              }}
            >
              {heading}
            </button>{' '}
            {isRenter
              ? '(care, deposit, ID & PIN handover rules).'
              : '(honest listing, handover & deposit refund rules).'}
          </span>
        </label>
      </div>

      {open &&
        createPortal(
          <motion.div
            className="wx-trust-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={heading}
            onClick={() => setOpen(false)}
            variants={modalBackdrop}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <motion.div
              className="wx-trust-modal wx-trust-modal--wide"
              onClick={(e) => e.stopPropagation()}
              variants={modalPanel}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <div className="wx-trust-modal-head">
                <span className="wx-trust-eyebrow">WardrobeX · Parul University</span>
                <button
                  type="button"
                  className="wx-trust-close"
                  onClick={() => setOpen(false)}
                  aria-label="Close terms"
                >
                  <X size={18} />
                </button>
              </div>

              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>
                  {heading}
                </h3>
                <p className="wx-trust-sub" style={{ marginTop: 4 }}>
                  {isRenter
                    ? 'Please read these terms carefully before sending your rental request.'
                    : 'Please read these terms carefully before publishing your outfit on campus.'}
                </p>
              </div>

              <div className="wx-terms-list">
                {items.map((item, idx) => (
                  <div key={item.title} className="wx-terms-item">
                    <strong>
                      {idx + 1}. {item.title}
                    </strong>
                    <p>{item.body}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: 6 }}>
                <button type="button" className="wx-trust-btn-ghost" onClick={() => setOpen(false)}>
                  Close
                </button>
                <button
                  type="button"
                  className="wx-trust-btn-primary"
                  onClick={() => {
                    onChange(true);
                    setOpen(false);
                  }}
                >
                  <CheckCircle2 size={15} />
                  <span>I Agree</span>
                </button>
              </div>
            </motion.div>
          </motion.div>,
          document.body
        )}
    </>
  );
}
