/**
 * Add Listing Screen
 * Multi-section form to create a new dress listing with image upload.
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ChevronRight, Check, Upload, Tag, Ruler, Palette, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createListing, updateListing, getListingById } from '../services/listings';
import { uploadMultipleImages } from '../services/cloudinary';
import { CATEGORIES, GENDERS, SIZES, COLORS, CONDITIONS, OCCASIONS, MATERIALS } from '../utils/constants';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import './AddListingScreen.css';

export default function AddListingScreen({ editMode = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewImages, setPreviewImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', brand: '', category: '', gender: '',
    size: '', color: '', condition: '', material: '', occasion: '',
    pricePerDay: '', deposit: '', location: '', pickupAddress: '',
    deliveryAvailable: false,
  });
  const [submitError, setSubmitError] = useState('');
  const [dataLoading, setDataLoading] = useState(editMode);
  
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
          occasion: data.occasion || '', pricePerDay: data.pricePerDay || '', deposit: data.deposit || '', 
          location: data.location || '', pickupAddress: data.pickupAddress || '',
          deliveryAvailable: data.deliveryAvailable || false,
        });
        if (data.images && data.images.length > 0) {
          setPreviewImages(data.images);
          // Populate imageFiles with dummy files so validation passes, 
          // we'll filter these out before upload
          setImageFiles(data.images.map(url => ({ existingUrl: url })));
        }
      } else {
        navigate('/home'); // Not owner or doesn't exist
      }
    } catch (error) {
      console.error("Error loading listing for edit", error);
    } finally {
      setDataLoading(false);
    }
  };

  const updateForm = (key, value) => setForm({ ...form, [key]: value });

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + previewImages.length > 6) {
      alert('Maximum 6 images allowed');
      return;
    }
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPreviewImages([...previewImages, ...newPreviews]);
    setImageFiles([...imageFiles, ...files]);
  };

  const removeImage = (index) => {
    setPreviewImages(previewImages.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setSubmitError('');
    if (!form.title || !form.pricePerDay || imageFiles.length === 0) {
      setSubmitError('Please fill in required fields (Title, Price) and add at least one image.');
      return;
    }

    setLoading(true);
    try {
      // Separate existing URLs from new files
      const existingUrls = imageFiles.filter(f => f.existingUrl).map(f => f.existingUrl);
      const newFiles = imageFiles.filter(f => !f.existingUrl);
      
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
      };

      if (editMode) {
        await updateListing(id, listingData);
      } else {
        await createListing(listingData, user);
      }

      navigate(editMode ? `/listing/${id}` : '/my-listings', { replace: true });
    } catch (error) {
      console.error('Error saving listing:', error);
      setSubmitError(error.message || 'Failed to save listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (dataLoading) {
    return <div className="page-container">Loading...</div>;
  }

  return (
    <div className="addlisting-screen">
      <div className="add-header page-container">
        <button className="add-back-btn" onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <div className="add-header-text">
          <h1>{editMode ? 'Edit Listing' : 'Create Listing'}</h1>
          <p>{editMode ? 'Update your item details' : 'List your outfit and start earning'}</p>
        </div>
        <div className="step-indicator">
          {[1, 2, 3].map(s => (
            <div key={s} className={`step-dot ${step >= s ? 'active' : ''}`}>
              {step > s ? <Check size={12} /> : s}
            </div>
          ))}
          <div className="step-line" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        </div>
      </div>

      <div className="addlisting-body page-container">
        {/* Step 1: Images & Basic Info */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="form-section">
            <h2 className="form-section-title">Photos & Details</h2>

            <div className="image-upload-grid">
              {previewImages.map((src, i) => (
                <div key={i} className="image-preview">
                  <img src={src} alt={`Preview ${i + 1}`} />
                  <button className="image-remove" onClick={() => removeImage(i)}><X size={14} /></button>
                  {i === 0 && <span className="image-cover-badge">Cover</span>}
                </div>
              ))}
              {previewImages.length < 6 && (
                <label className="image-upload-btn">
                  <Camera size={24} />
                  <span>Add Photo</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageSelect} hidden />
                </label>
              )}
            </div>

            <Input label="Title" value={form.title} onChange={(e) => updateForm('title', e.target.value)} placeholder="e.g. Red Silk Saree" required />
            <Input label="Description" value={form.description} onChange={(e) => updateForm('description', e.target.value)} placeholder="Describe your outfit..." multiline rows={3} />
            <Input label="Brand" value={form.brand} onChange={(e) => updateForm('brand', e.target.value)} placeholder="e.g. Zara, H&M, FabIndia" />

            <div className="form-row">
              <div className="select-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => updateForm('category', e.target.value)}>
                  <option value="">Select</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div className="select-group">
                <label>Gender</label>
                <select value={form.gender} onChange={(e) => updateForm('gender', e.target.value)}>
                  <option value="">Select</option>
                  {GENDERS.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
                </select>
              </div>
            </div>

            <Button variant="primary" fullWidth onClick={() => setStep(2)}>Continue</Button>
          </motion.div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="form-section">
            <h2 className="form-section-title">Specifications</h2>

            <div className="chip-selector">
              <label>Size</label>
              <div className="chip-options">
                {SIZES.map(s => (
                  <button key={s} className={`chip ${form.size === s ? 'active' : ''}`} onClick={() => updateForm('size', s)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="chip-selector">
              <label>Condition</label>
              <div className="chip-options">
                {CONDITIONS.map(c => (
                  <button key={c.id} className={`chip ${form.condition === c.id ? 'active' : ''}`} onClick={() => updateForm('condition', c.id)}>{c.label}</button>
                ))}
              </div>
            </div>

            <div className="chip-selector">
              <label>Color</label>
              <div className="chip-options color-chips">
                {COLORS.slice(0, 10).map(c => (
                  <button key={c.id} className={`color-chip ${form.color === c.id ? 'active' : ''}`}
                    onClick={() => updateForm('color', c.id)} title={c.label}>
                    <span className="color-dot" style={{ background: c.hex }} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="select-group">
                <label>Occasion</label>
                <select value={form.occasion} onChange={(e) => updateForm('occasion', e.target.value)}>
                  <option value="">Select</option>
                  {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="select-group">
                <label>Material</label>
                <select value={form.material} onChange={(e) => updateForm('material', e.target.value)}>
                  <option value="">Select</option>
                  {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row-btns">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button variant="primary" onClick={() => setStep(3)}>Continue</Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Pricing & Location */}
        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="form-section">
            <h2 className="form-section-title">Pricing & Location</h2>

            <div className="form-row">
              <Input label="Price per Day (₹)" type="number" value={form.pricePerDay}
                onChange={(e) => updateForm('pricePerDay', e.target.value)} placeholder="500" required />
              <Input label="Security Deposit (₹)" type="number" value={form.deposit}
                onChange={(e) => updateForm('deposit', e.target.value)} placeholder="2000" />
            </div>

            <Input label="Location / City" value={form.location}
              onChange={(e) => updateForm('location', e.target.value)} placeholder="Mumbai, India" />
            <Input label="Pickup Address" value={form.pickupAddress}
              onChange={(e) => updateForm('pickupAddress', e.target.value)} placeholder="Full address for pickup" multiline rows={2} />

            <div className="toggle-row">
              <span>Delivery Available</span>
              <button className={`toggle-btn ${form.deliveryAvailable ? 'active' : ''}`}
                onClick={() => updateForm('deliveryAvailable', !form.deliveryAvailable)}>
                <span className="toggle-knob" />
              </button>
            </div>

            {submitError && (
              <motion.div 
                className="auth-error" 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: 'var(--space-md)' }}
              >
                {submitError}
              </motion.div>
            )}

            <div className="form-row-btns" style={{ marginTop: 'var(--space-xl)' }}>
              <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
              <Button variant="primary" onClick={handleSubmit} loading={loading} icon={editMode ? <Check size={16} /> : <Upload size={16} />}>
                {loading ? `Uploading ${uploadProgress}%` : (editMode ? 'Save Changes' : 'Publish Listing')}
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      <div style={{ height: 'calc(var(--bottom-nav-height) + var(--space-xl))' }} />
    </div>
  );
}
