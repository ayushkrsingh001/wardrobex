/**
 * Student ID Verification Screen (/verify-student)
 * Real Firestore + Cloudinary flow for Parul University Student ID verification.
 * States: not_submitted | pending | approved (verified) | rejected
 */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { safeBack } from '../utils/nav';
import {
  ChevronLeft, ShieldCheck, Upload, CheckCircle2, Clock,
  AlertCircle, Lock, Loader2, ArrowRight, Camera
} from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { uploadImage } from '../services/cloudinary';
import { PU_INSTITUTE_GROUPS, PU_HOSTEL_GROUPS } from '../utils/trust';
import { TrustBadge } from '../components/common/TrustComponents';
import './AddListingScreen.css';

export default function StudentVerificationScreen() {
  const { user, userData, refreshUserData } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const [existingReq, setExistingReq] = useState(null);
  const [loadingReq, setLoadingReq] = useState(true);

  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [institute, setInstitute] = useState('');
  const [semester, setSemester] = useState('');
  const [hostel, setHostel] = useState('');
  const [phone, setPhone] = useState('');

  const [idCardFile, setIdCardFile] = useState(null);
  const [idCardPreview, setIdCardPreview] = useState('');
  const [selfieFile, setSelfieFile] = useState(null);
  const [selfiePreview, setSelfiePreview] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'verificationRequests', user.uid));
        if (active && snap.exists()) {
          setExistingReq({ id: snap.id, ...snap.data() });
        }
      } catch (err) {
        console.error('Error loading verification request:', err);
      } finally {
        if (active) setLoadingReq(false);
      }
    };
    load();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!userData) return;
    setEnrollmentNo((prev) => prev || userData.enrollmentNo || '');
    setInstitute((prev) => prev || userData.institute || '');
    setSemester((prev) => prev || userData.semester || '');
    setHostel((prev) => prev || userData.hostel || '');
    setPhone((prev) => prev || userData.phone || '');
  }, [userData]);

  const handleFilePick = (type, e) => {
    if (!isOnline) {
      setError('You are offline. Reconnect before uploading verification photos.');
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    if (type === 'idCard') {
      setIdCardFile(file);
      setIdCardPreview(preview);
    } else {
      setSelfieFile(file);
      setSelfiePreview(preview);
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isOnline) {
      setError('You are offline. Reconnect to submit your ID verification.');
      return;
    }

    if (!enrollmentNo.trim() || !institute || !phone.trim()) {
      setError('Please enter your Enrollment Number, Institute, and Phone Number.');
      return;
    }
    if (!idCardFile || !selfieFile) {
      setError('Please upload both your Parul University ID Card photo and a selfie with your ID.');
      return;
    }

    setSubmitting(true);
    try {
      const [idCardUrl, selfieUrl] = await Promise.all([
        uploadImage(idCardFile),
        uploadImage(selfieFile),
      ]);

      const payload = {
        uid: user.uid,
        name: userData?.name || user.displayName || 'PU Student',
        email: userData?.email || user.email || '',
        enrollmentNo: enrollmentNo.trim().toUpperCase(),
        institute,
        semester: semester.trim(),
        hostel,
        phone: phone.trim(),
        idCardUrl,
        selfieUrl,
        status: 'pending',
        rejectionReason: '',
        submittedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'verificationRequests', user.uid), payload);
      await updateDoc(doc(db, 'users', user.uid), {
        enrollmentNo: payload.enrollmentNo,
        institute: payload.institute,
        semester: payload.semester,
        hostel: payload.hostel,
        phone: payload.phone,
        verificationStatus: 'pending',
      });

      await refreshUserData();
      setExistingReq({ ...payload, submittedAt: new Date() });
    } catch (err) {
      console.error('Error submitting verification:', err);
      setError(err.message || 'Could not submit verification request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const status = userData?.verified
    ? 'approved'
    : existingReq?.status || userData?.verificationStatus || 'none';

  return (
    <main className="wx-wizard">
      <div className="wx-wizard-top">
        <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, '/profile')}>
          <ChevronLeft size={18} />
          <span>Back</span>
        </button>
        <TrustBadge userData={userData} compact />
      </div>

      <div className="wx-wizard-head">
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--accent-gold-dark)' }}>
          Parul University · Trust &amp; Identity
        </span>
        <h1 className="wx-home-title">Student ID Verification</h1>
        <p className="wx-home-subtitle" style={{ margin: '0 auto', maxWidth: 560 }}>
          Unlock the Gold Shield badge to rent outfits and lend from your hostel closet across campus.
        </p>
      </div>

      {loadingReq ? (
        <div className="skeleton" style={{ height: 280, borderRadius: 24 }} />
      ) : status === 'approved' ? (
        <section className="wx-wizard-card" style={{ alignItems: 'center', textAlign: 'center', gap: 14 }}>
          <div className="wx-verify-gate-icon">
            <CheckCircle2 size={28} color="var(--accent-gold-dark)" />
          </div>
          <TrustBadge userData={userData} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, margin: 0 }}>
            You are ID Verified!
          </h2>
          <p style={{ margin: 0, maxWidth: 460, fontSize: 14, color: 'var(--text-muted)' }}>
            Your Parul University student identity is verified. You can now reserve outfits and publish listings across campus.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 6 }}>
            <button type="button" className="wx-wiz-btn-primary" onClick={() => navigate('/listing/new')}>
              <span>Lend an Outfit</span>
              <ArrowRight size={16} />
            </button>
            <button type="button" className="wx-trust-btn-ghost" onClick={() => navigate('/explore')}>
              Browse Outfits
            </button>
          </div>
        </section>
      ) : status === 'pending' ? (
        <section className="wx-wizard-card" style={{ alignItems: 'center', textAlign: 'center', gap: 14 }}>
          <div className="wx-verify-gate-icon">
            <Clock size={26} color="var(--accent-gold-dark)" />
          </div>
          <span className="wx-trust-badge wx-trust-badge--gold">Verification Pending Review</span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, margin: 0 }}>
            We’re reviewing your PU Student ID
          </h2>
          <p style={{ margin: 0, maxWidth: 480, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.55 }}>
            Your request for enrollment <strong>{existingReq?.enrollmentNo || userData?.enrollmentNo || '—'}</strong> has been received. You will get a notification once an admin approves your Gold Shield badge.
          </p>

          <div className="wx-profile-details-grid" style={{ width: '100%', textAlign: 'left', marginTop: 6 }}>
            <div className="wx-detail-pill">
              <div>
                <span className="wx-detail-label">Institute</span>
                <strong>{existingReq?.institute || userData?.institute || '—'}</strong>
              </div>
            </div>
            <div className="wx-detail-pill">
              <div>
                <span className="wx-detail-label">Hostel / Residence</span>
                <strong>{existingReq?.hostel || userData?.hostel || '—'}</strong>
              </div>
            </div>
            <div className="wx-detail-pill">
              <div>
                <span className="wx-detail-label">Phone</span>
                <strong>{existingReq?.phone || userData?.phone || '—'}</strong>
              </div>
            </div>
            <div className="wx-detail-pill">
              <div>
                <span className="wx-detail-label">Status</span>
                <strong style={{ color: 'var(--accent-gold-dark)' }}>Pending Admin Review</strong>
              </div>
            </div>
          </div>

          <button type="button" className="wx-trust-btn-ghost" onClick={() => navigate('/explore')}>
            Continue Browsing Outfits
          </button>
        </section>
      ) : (
        <form className="wx-wizard-card" onSubmit={handleSubmit}>
          {status === 'rejected' && (
            <div className="wx-trust-error" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Previous verification was rejected.</strong>{' '}
                {existingReq?.rejectionReason || userData?.verificationNote || 'Please upload a clearer ID card photo and selfie with matching details.'}
              </div>
            </div>
          )}

          <div className="wx-wiz-grid-2">
            <div className="wx-wiz-field">
              <label>PU Enrollment Number *</label>
              <input
                type="text"
                value={enrollmentNo}
                onChange={(e) => setEnrollmentNo(e.target.value)}
                placeholder="e.g., 2203031050123"
                required
              />
            </div>
            <div className="wx-wiz-field">
              <label>Phone / WhatsApp Number *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                required
              />
            </div>
          </div>

          <div className="wx-wiz-grid-2">
            <div className="wx-wiz-field">
              <label>Institute / College *</label>
              <select value={institute} onChange={(e) => setInstitute(e.target.value)} required>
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
              <label>Branch / Semester / Year</label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g., B.Tech CSE · Sem 6"
              />
            </div>
          </div>

          <div className="wx-wiz-field">
            <label>Hostel / Residence</label>
            <select value={hostel} onChange={(e) => setHostel(e.target.value)}>
              <option value="">Select hostel / residence</option>
              {PU_HOSTEL_GROUPS.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.options.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="wx-wiz-grid-2">
            <div className="wx-wiz-field">
              <label>Parul University ID Card (Front) *</label>
              <label className="wx-photo-dropzone" style={{ aspectRatio: '16 / 10', overflow: 'hidden', padding: idCardPreview ? 0 : 12, opacity: isOnline ? 1 : 0.5, pointerEvents: isOnline ? 'auto' : 'none' }}>
                {idCardPreview ? (
                  <img src={idCardPreview} alt="ID Card preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <>
                    <Upload size={22} color="#856834" />
                    <span>{isOnline ? 'Upload ID Card Photo' : 'Offline'}</span>
                  </>
                )}
                <input type="file" accept="image/*" hidden disabled={!isOnline} onChange={(e) => handleFilePick('idCard', e)} />
              </label>
            </div>

            <div className="wx-wiz-field">
              <label>Selfie Holding Your ID Card *</label>
              <label className="wx-photo-dropzone" style={{ aspectRatio: '16 / 10', overflow: 'hidden', padding: selfiePreview ? 0 : 12, opacity: isOnline ? 1 : 0.5, pointerEvents: isOnline ? 'auto' : 'none' }}>
                {selfiePreview ? (
                  <img src={selfiePreview} alt="Selfie preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <>
                    <Camera size={22} color="#856834" />
                    <span>{isOnline ? 'Upload Selfie with ID' : 'Offline'}</span>
                  </>
                )}
                <input type="file" accept="image/*" hidden disabled={!isOnline} onChange={(e) => handleFilePick('selfie', e)} />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '12px 14px', borderRadius: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', fontSize: 12, color: 'var(--text-muted)' }}>
            <Lock size={15} color="#856834" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              <strong>Privacy promise:</strong> Your ID card photo &amp; selfie are used strictly for verification review and are never visible to other students on the marketplace.
            </span>
          </div>

          {!isOnline && (
            <div className="wx-offline-inline-note" role="status">
              You&apos;re offline. ID uploads and submission are paused until you reconnect.
            </div>
          )}

          {error && <div className="wx-login-error" role="alert">{error}</div>}

          <div className="wx-wiz-footer">
            <button type="button" className="wx-wiz-btn-ghost" onClick={() => navigate('/explore')}>
              Browse First
            </button>
            <button type="submit" className="wx-wiz-btn-primary" disabled={!isOnline || submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="wx-login-spinner" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={16} />
                  <span>Submit for Verification</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
