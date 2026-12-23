/**
 * Edit Profile Screen
 * Lets Parul University students update their basic & campus details:
 * photo, name, bio, phone/WhatsApp (with public visibility toggle),
 * hostel/residence, institute, semester/year, and preferred handover point.
 */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Camera, Check, Loader2, ShieldCheck } from 'lucide-react';
import { safeBack } from '../utils/nav';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { uploadImage } from '../services/cloudinary';
import { PU_HANDOVER_SPOTS, PU_HOSTEL_GROUPS, PU_INSTITUTE_GROUPS } from '../utils/trust';
import './AddListingScreen.css';

export default function EditProfileScreen() {
  const { user, userData, refreshUserData } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: '',
    bio: '',
    phone: '',
    showPhonePublic: false,
    institute: '',
    semester: '',
    hostel: '',
    preferredPickup: 'Main Food Court',
    location: 'Parul University · Vadodara',
    responseTime: 'Usually within an hour',
  });
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!userData) return;
    setForm({
      name: userData.name || '',
      bio: userData.bio || '',
      phone: userData.phone || '',
      showPhonePublic: Boolean(userData.showPhonePublic),
      institute: userData.institute || '',
      semester: userData.semester || '',
      hostel: userData.hostel || '',
      preferredPickup: userData.preferredPickup || 'Main Food Court',
      location: userData.location || 'Parul University · Vadodara',
      responseTime: userData.responseTime || 'Usually within an hour',
    });
    setPhotoPreview(userData.photo || '');
  }, [userData]);

  const updateField = (key, value) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePhotoChange = (e) => {
    if (!isOnline) {
      setError('You are offline. Reconnect to change your profile photo.');
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!isOnline) {
      setError('You are offline. Reconnect before saving profile changes.');
      return;
    }
    if (!form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setSaving(true);
    setError('');
    setSaved(false);

    try {
      let photoUrl = userData?.photo || '';
      if (photoFile) {
        photoUrl = await uploadImage(photoFile);
      }

      const updates = {
        name: form.name.trim(),
        bio: form.bio.trim(),
        phone: form.phone.trim(),
        showPhonePublic: Boolean(form.showPhonePublic),
        institute: form.institute.trim(),
        semester: form.semester.trim(),
        hostel: form.hostel.trim(),
        preferredPickup: form.preferredPickup,
        location: form.location.trim() || 'Parul University · Vadodara',
        responseTime: form.responseTime.trim() || 'Usually within an hour',
        photo: photoUrl,
      };

      await updateDoc(doc(db, 'users', user.uid), updates);
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: updates.name,
          photoURL: photoUrl || null,
        });
      }
      await refreshUserData();
      setSaved(true);
      navigate('/profile', { replace: true });
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="wx-wizard">
      <div className="wx-wizard-top">
        <button type="button" className="wx-pdp-back" onClick={() => safeBack(navigate, location, '/profile')}>
          <ChevronLeft size={18} />
          <span>Back</span>
        </button>
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--accent-gold-dark)' }}>
          PU Student Profile
        </span>
      </div>

      <div className="wx-wizard-head">
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--accent-gold-dark)' }}>
          Public Profile &amp; Campus Details
        </span>
        <h1 className="wx-home-title">Edit Profile</h1>
        <p className="wx-home-subtitle" style={{ margin: '0 auto', maxWidth: 540 }}>
          Add your institute, hostel, pickup spot, and optional contact details so fellow PU students trust your closet.
        </p>
      </div>

      <form className="wx-wizard-card" onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div className="wx-profile-avatar" style={{ width: 76, height: 76 }}>
            {photoPreview ? (
              <img src={photoPreview} alt={form.name || 'Profile'} />
            ) : (
              <span>{(form.name || userData?.name || '?')[0].toUpperCase()}</span>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label
              className="wx-wiz-btn-ghost"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 16px',
                border: '1px solid var(--border-light)',
                borderRadius: 9999,
                background: 'var(--bg-primary)',
                opacity: isOnline ? 1 : 0.5,
                pointerEvents: isOnline ? 'auto' : 'none',
              }}
            >
              <Camera size={15} color="var(--accent-gold-dark)" />
              <span>{isOnline ? 'Change Photo' : 'Offline'}</span>
              <input type="file" accept="image/*" hidden disabled={!isOnline} onChange={handlePhotoChange} />
            </label>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Clear portrait recommended for trust</span>
          </div>
        </div>

        <div className="wx-wiz-grid-2">
          <div className="wx-wiz-field">
            <label>Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g., Aarav Patel"
              required
            />
          </div>
          <div className="wx-wiz-field">
            <label>Campus Location / Area</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="Parul University · Vadodara"
            />
          </div>
        </div>

        <div className="wx-wiz-field">
          <label>Short Bio</label>
          <textarea
            rows={2}
            value={form.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            placeholder="e.g., Sharing ethnic, fest & formal outfits on campus."
          />
        </div>

        <div className="wx-wiz-grid-2">
          <div className="wx-wiz-field">
            <label>Institute / College</label>
            <select value={form.institute} onChange={(e) => updateField('institute', e.target.value)}>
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
              value={form.semester}
              onChange={(e) => updateField('semester', e.target.value)}
              placeholder="e.g., B.Tech CSE · Sem 6"
            />
          </div>
        </div>

        <div className="wx-wiz-grid-2">
          <div className="wx-wiz-field">
            <label>Hostel / Residence</label>
            <select
              value={form.hostel}
              onChange={(e) => updateField('hostel', e.target.value)}
            >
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
          <div className="wx-wiz-field">
            <label>Preferred Campus Handover Point</label>
            <select value={form.preferredPickup} onChange={(e) => updateField('preferredPickup', e.target.value)}>
              {PU_HANDOVER_SPOTS.map((spot) => (
                <option key={spot} value={spot}>{spot}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="wx-wiz-grid-2">
          <div className="wx-wiz-field">
            <label>Phone / WhatsApp Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="e.g., +91 98765 43210"
            />
          </div>
          <div className="wx-wiz-field">
            <label>Typical Response Time</label>
            <select value={form.responseTime} onChange={(e) => updateField('responseTime', e.target.value)}>
              <option value="Usually within 15 minutes">Usually within 15 minutes</option>
              <option value="Usually within an hour">Usually within an hour</option>
              <option value="Usually within a few hours">Usually within a few hours</option>
            </select>
          </div>
        </div>

        <div
          className={`wx-delivery-row ${form.showPhonePublic ? 'is-active' : ''}`}
          onClick={() => updateField('showPhonePublic', !form.showPhonePublic)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              updateField('showPhonePublic', !form.showPhonePublic);
            }
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 500 }}>
              <ShieldCheck size={15} color="#856834" />
              <span>Show phone number on my public profile</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              When OFF, your contact number stays private and is shared only after booking confirmation.
            </div>
          </div>
          <div className={`wx-switch ${form.showPhonePublic ? 'is-on' : ''}`}>
            <span className="wx-switch-knob" />
          </div>
        </div>

        {!isOnline && (
          <div className="wx-offline-inline-note" role="status">
            You&apos;re offline. Profile edits and photo uploads are paused until you reconnect.
          </div>
        )}

        {error && <div className="wx-login-error" role="alert">{error}</div>}
        {saved && (
          <div className="wx-trust-success">
            <Check size={15} />
            <span>Profile saved!</span>
          </div>
        )}

        <div className="wx-wiz-footer">
          <button type="button" className="wx-wiz-btn-ghost" onClick={() => navigate('/profile')}>
            Cancel
          </button>
          <button type="submit" className="wx-wiz-btn-primary" disabled={!isOnline || saving}>
            {saving ? (
              <>
                <Loader2 size={16} className="wx-login-spinner" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}
