/**
 * Add Listing Screen
 * 3-step editorial listing wizard adapted from Stitch CreateListingWizard.html.
 */
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, Check, ArrowRight, ChevronLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { SILK_SPRING, tabPanelVariants } from '../utils/motion';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { createListing, updateListing, getListingById } from '../services/listings';
import { uploadMultipleImages } from '../services/cloudinary';
import { CATEGORIES, GENDERS, SIZES, COLORS, CONDITIONS, OCCASIONS, MATERIALS } from '../utils/constants';
import { PU_HANDOVER_SPOTS, PU_HOSTEL_GROUPS, PU_INSTITUTE_GROUPS } from '../utils/trust';
import { VerificationGateCard, TermsAgreementField } from '../components/common/TrustComponents';
import './AddListingScreen.css';

export default function AddListingScreen({ editMode = false }) {
  const { user, userData } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewImages, setPreviewImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', brand: '', category: '', gender: '',
    size: '', color: '', condition: '', material: '', occasion: '', institute: '', hostel: '',
    pricePerDay: '', deposit: '', location: 'Main Food Court', pickupAddress: '',
    deliveryAvailable: false,
  });
  const [submitError, setSubmitError] = useState('');
  const [dataLoading, setDataLoading] = useState(editMode);
  const [acceptedTerms, setAcceptedTerms] = useState(editMode);

  useEffect(() => {
    if (editMode && id) {
      loadListingData();
    }
  }, [editMode, id]);

  const loadListingData = async () => {
    try {
      const data = await getListingById(id);
      if (data && data.ownerId === user.uid) {
        setForm({
          title: data.title || '', description: data.description || '', brand: data.brand || '',
          category: data.category || '', gender: data.gender || '', size: data.size || '',
          color: data.color || '', condition: data.condition || '', material: data.material || '',
          occasion: data.occasion || '', institute: data.institute || '', hostel: data.hostel || '', pricePerDay: data.pricePerDay || '', deposit: data.deposit || '',
          location: data.location || 'Main Food Court', pickupAddress: data.pickupAddress || '',
          deliveryAvailable: data.deliveryAvailable || false,
        });
        if (data.images && data.images.length > 0) {
          setPreviewImages(data.images);
          setImageFiles(data.images.map((url) => ({ existingUrl: url })));
        }
      } else {
        navigate('/home');
      }
    } catch (error) {
      console.error('Error loading listing for edit', error);
    } finally {
      setDataLoading(false);
    }
  };

  const updateForm = (key, value) => setForm({ ...form, [key]: value });

  const handleImageSelect = (e) => {
    if (!isOnline) {
      setSubmitError('You are offline. Reconnect before uploading images.');
      e.target.value = '';
      return;
    }
    const files = Array.from(e.target.files);
    if (files.length + previewImages.length > 6) {
      alert('Maximum 6 images allowed');
      return;
    }
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setPreviewImages([...previewImages, ...newPreviews]);
    setImageFiles([...imageFiles, ...files]);
  };

  const removeImage = (index) => {
    setPreviewImages(previewImages.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setSubmitError('');
    if (!isOnline) {
      setSubmitError('You are offline. Reconnect to publish or update your listing.');
      return;
    }
    if (!form.title || !form.pricePerDay || imageFiles.length === 0) {
      setSubmitError('Please fill in required fields (Title, Price) and add at least one image.');
      return;
    }
    if (!editMode && !acceptedTerms) {
      setSubmitError('Please agree to the Lending Terms & Conditions before publishing.');
      return;
    }

    setLoading(true);
    try {
      const existingUrls = imageFiles.filter((f) => f.existingUrl).map((f) => f.existingUrl);
      const newFiles = imageFiles.filter((f) => !f.existingUrl);

      let newImageUrls = [];
      if (newFiles.length > 0) {
        newImageUrls = await uploadMultipleImages(newFiles, (completed, total) => {
          setUploadProgress(Math.round((completed / total) * 100));
        });
      }

      const finalImages = [...existingUrls, ...newImageUrls];
      const listingData = {
        ...form,
        images: finalImages,
        pricePerDay: Number(form.pricePerDay),
        deposit: Number(form.deposit) || 0,
        termsAccepted: true,
        termsAcceptedAt: new Date().toISOString(),
      };

      if (editMode) {
        await updateListing(id, listingData);
      } else {
        await createListing(listingData, user);
      }

      navigate(editMode ? `/listing/${id}` : '/profile', { replace: true });
    } catch (error) {
      console.error('Error saving listing:', error);
      setSubmitError(error.message || 'Failed to save listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (dataLoading) {
    return (
      <main className="wx-wizard">
        <div className="skeleton" style={{ height: 400, borderRadius: 24 }} />
      </main>
    );
  }

  if (!editMode && !userData?.verified) {
    return (
      <main className="wx-wizard">
        <VerificationGateCard
          title="ID Verification Required to Lend"
          message="Unverified accounts can browse and save outfits. To protect Parul University students, ID Verification (Gold Shield) is required before publishing listings."
          onAction={() => navigate('/verify-student')}
          actionLabel={userData?.verificationStatus === 'pending' ? 'View Verification Status' : 'Verify Student ID'}
          secondaryAction={() => navigate('/explore')}
          secondaryLabel="Browse Outfits"
        />
        <div style={{ height: 'calc(var(--bottom-nav-height) + 16px)' }} />
      </main>
    );
  }

  const steps = [
    { num: 1, label: 'Photos & Basics' },
    { num: 2, label: 'Fit & Care' },
    { num: 3, label: 'Rate & Hostel Pickup' },
  ];

  return (
    <main className="wx-wizard">
      <div className="wx-wizard-top">
        <button type="button" className="wx-pdp-back" onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}>
          <ChevronLeft size={18} />
          <span>{step > 1 ? 'Back' : 'Back to Dashboard'}</span>
        </button>
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--accent-gold-dark)' }}>₹0 Listing Fee</span>
      </div>

      <div className="wx-wizard-head">
        <h1 className="wx-home-title">{editMode ? 'Edit Listing' : 'Lend an Outfit on Campus'}</h1>
        <p className="wx-home-subtitle" style={{ margin: '0 auto', maxWidth: 560 }}>
          {editMode
            ? 'Update your piece details, handover point, and availability.'
            : 'Earn pocket money from your Ethnic Day, Dhoom, and placement outfits with verified PU student IDs and refundable deposits.'}
        </p>
      </div>

      <div className="wx-wizard-stepper">
        {steps.map((s) => {
          const isActive = step === s.num;
          return (
            <button
              key={s.num}
              type="button"
              className={`wx-stepper-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setStep(s.num)}
              style={{ position: 'relative', borderBottomColor: 'var(--border-light)' }}
            >
              <span className="wx-stepper-num">Step {s.num}</span>
              <span className="wx-stepper-label">{s.label}</span>
              {isActive && (
                <motion.span
                  layoutId="wizard-step-underline"
                  transition={SILK_SPRING}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: -2,
                    height: 2,
                    background: 'var(--accent-gold)',
                    borderRadius: 9999,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      <form className="wx-wizard-card" onSubmit={handleSubmit}>
        <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step-1" variants={tabPanelVariants} initial="initial" animate="animate" exit="exit" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="wx-wiz-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Outfit Photos (up to 6)</label>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Natural daylight or fest shots work best</span>
              </div>
              <div className="wx-photo-grid">
                {previewImages.map((src, i) => (
                  <div key={i} className="wx-photo-tile">
                    <img src={src} alt={`Preview ${i + 1}`} />
                    {i === 0 && <span className="wx-photo-cover">Cover</span>}
                    <button type="button" className="wx-photo-remove" onClick={() => removeImage(i)} aria-label="Remove photo">
                      <X size={13} />
                    </button>
                  </div>
                ))}
                {previewImages.length < 6 && (
                  <label className="wx-photo-dropzone" style={!isOnline ? { opacity: 0.5, pointerEvents: 'none' } : undefined}>
                    <Camera size={22} color="#856834" />
                    <span>{isOnline ? 'Add Photo' : 'Offline'}</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageSelect} disabled={!isOnline} hidden />
                  </label>
                )}
              </div>
            </div>

            <div className="wx-wiz-field">
              <label>Listing Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateForm('title', e.target.value)}
                placeholder="e.g., Ivory Embroidered Silk Lehenga"
                required
              />
            </div>

            <div className="wx-wiz-field">
              <label>Description &amp; Fit Notes</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateForm('description', e.target.value)}
                placeholder="Describe the silhouette, embroidery, fit, and fest occasion notes..."
              />
            </div>

            <div className="wx-wiz-grid-3">
              <div className="wx-wiz-field">
                <label>Brand / Designer</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => updateForm('brand', e.target.value)}
                  placeholder="e.g., Sabyasachi, Zara"
                />
              </div>
              <div className="wx-wiz-field">
                <label>Your Institute (PU)</label>
                <select value={form.institute} onChange={(e) => updateForm('institute', e.target.value)}>
                  <option value="">Select institute</option>
                  {PU_INSTITUTE_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="wx-wiz-field">
                <label>Your Hostel (Optional)</label>
                <select value={form.hostel} onChange={(e) => updateForm('hostel', e.target.value)}>
                  <option value="">Select hostel</option>
                  {PU_HOSTEL_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div className="wx-wiz-grid-2">
              <div className="wx-wiz-field">
                <label>Category</label>
                <select value={form.category} onChange={(e) => updateForm('category', e.target.value)}>
                  <option value="">Select</option>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div className="wx-wiz-field">
                <label>Gender</label>
                <select value={form.gender} onChange={(e) => updateForm('gender', e.target.value)}>
                  <option value="">Select</option>
                  {GENDERS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
                </select>
              </div>
            </div>

            <div className="wx-wiz-footer wx-wiz-footer--end">
              <button type="button" className="wx-wiz-btn-primary" onClick={() => setStep(2)}>
                <span>Continue to Fit &amp; Care</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step-2" variants={tabPanelVariants} initial="initial" animate="animate" exit="exit" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="wx-wiz-field">
              <label>Size</label>
              <div className="wx-wiz-chips">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`wx-wiz-chip ${form.size === s ? 'is-active' : ''}`}
                    onClick={() => updateForm('size', s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="wx-wiz-field">
              <label>Condition</label>
              <div className="wx-wiz-chips">
                {CONDITIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`wx-wiz-chip ${form.condition === c.id ? 'is-active' : ''}`}
                    onClick={() => updateForm('condition', c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="wx-wiz-field">
              <label>Color</label>
              <div className="wx-wiz-chips">
                {COLORS.slice(0, 12).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`wx-wiz-chip ${form.color === c.id ? 'is-active' : ''}`}
                    onClick={() => updateForm('color', c.id)}
                  >
                    <span className="wx-color-swatch" style={{ background: c.hex }} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="wx-wiz-grid-2">
              <div className="wx-wiz-field">
                <label>Occasion</label>
                <select value={form.occasion} onChange={(e) => updateForm('occasion', e.target.value)}>
                  <option value="">Select</option>
                  {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="wx-wiz-field">
                <label>Primary Material</label>
                <select value={form.material} onChange={(e) => updateForm('material', e.target.value)}>
                  <option value="">Select</option>
                  {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div className="wx-wiz-footer">
              <button type="button" className="wx-wiz-btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button type="button" className="wx-wiz-btn-primary" onClick={() => setStep(3)}>
                <span>Continue to Rate &amp; Pickup</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step-3" variants={tabPanelVariants} initial="initial" animate="animate" exit="exit" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="wx-wiz-grid-2">
              <div className="wx-wiz-field">
                <label>Price per Day (₹) *</label>
                <input
                  type="number"
                  value={form.pricePerDay}
                  onChange={(e) => updateForm('pricePerDay', e.target.value)}
                  placeholder="450"
                  required
                />
              </div>
              <div className="wx-wiz-field">
                <label>Refundable Security Deposit (₹)</label>
                <input
                  type="number"
                  value={form.deposit}
                  onChange={(e) => updateForm('deposit', e.target.value)}
                  placeholder="1500"
                />
              </div>
            </div>

            <div className="wx-wiz-field">
              <label>Preferred Campus Handover Point *</label>
              <select
                value={form.location || 'Main Food Court'}
                onChange={(e) => updateForm('location', e.target.value)}
                required
              >
                {PU_HANDOVER_SPOTS.map((spot) => (
                  <option key={spot} value={spot}>{spot}</option>
                ))}
              </select>
            </div>

            <div className="wx-wiz-field">
              <label>Pickup Spot Note / Landmark (Optional)</label>
              <textarea
                rows={2}
                value={form.pickupAddress}
                onChange={(e) => updateForm('pickupAddress', e.target.value)}
                placeholder="e.g., Near entrance gate, available 5 PM – 8 PM (exact spot shared after approval)"
              />
            </div>

            <div
              className={`wx-delivery-row ${form.deliveryAvailable ? 'is-active' : ''}`}
              onClick={() => updateForm('deliveryAvailable', !form.deliveryAvailable)}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Offer Hostel Delivery</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Direct hostel handover on campus for +₹50 extra</div>
              </div>
              <div className={`wx-switch ${form.deliveryAvailable ? 'is-on' : ''}`}>
                <span className="wx-switch-knob" />
              </div>
            </div>

            {!editMode && (
              <TermsAgreementField
                mode="lender"
                checked={acceptedTerms}
                onChange={setAcceptedTerms}
              />
            )}

            {!isOnline && (
              <div className="wx-offline-inline-note" role="status">
                You&apos;re offline. Image upload and listing publish are paused until you reconnect.
              </div>
            )}

            {submitError && (
              <div className="wx-login-error" role="alert">{submitError}</div>
            )}

            <div className="wx-wiz-footer">
              <button type="button" className="wx-wiz-btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button type="submit" className="wx-wiz-btn-primary" disabled={!isOnline || loading || (!editMode && !acceptedTerms)}>
                {loading ? (
                  <>
                    <Loader2 size={16} className="wx-login-spinner" />
                    <span>Uploading {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    {editMode ? <Check size={16} /> : <CheckCircle2 size={16} />}
                    <span>{editMode ? 'Save Changes' : 'Publish to PU Marketplace'}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </form>

      <div style={{ height: 'calc(var(--bottom-nav-height) + 16px)' }} />
    </main>
  );
}
