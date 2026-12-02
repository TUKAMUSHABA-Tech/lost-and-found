import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  PlusCircle,
  ShieldAlert,
  Lock,
  AlertCircle,
  CheckCircle2,
  Camera,
  Image as ImageIcon,
  X,
  UserPlus,
  LogIn
} from 'lucide-react';

const CATEGORIES = [
  'Keys',
  'Electronics',
  'ID & Documents',
  'Bags & Wallets',
  'Books & Stationery',
  'Clothing & Accessories',
  'Other'
];

const CAMPUS_LOCATIONS = [
  'N5B Lecture Hall',
  'Touch of Class Restaurant',
  'Hamu Mukasa Library',
  'Premium Hostel',
  'Main Campus Hall',
  'Tech Lab',
  'University Chapel Grounds',
  'Main Gate / Security Post',
  'Faculty of Social Sciences Block',
  'Sports Ground / Pavilion'
];

// Compress mobile camera/gallery photos so uploads stay fast and lightweight
function compressImageFile(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format. Please choose a JPG or PNG photo.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ReportPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'lost' ? 'lost' : 'found';

  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Keys');
  const [location, setLocation] = useState('N5B Lecture Hall');
  const [dateIncident, setDateIncident] = useState(new Date().toISOString().split('T')[0]);
  const [publicDescription, setPublicDescription] = useState('');
  const [identifyingDetails, setIdentifyingDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'lost' || paramType === 'found') {
      setType(paramType);
    }
  }, [searchParams]);

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressedDataUrl,
          filename: file.name || 'phone_photo.jpg'
        })
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to upload photo.');
      }
      setImageUrl(data.url);
    } catch (err) {
      setError(err.message || 'Could not process photo.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  // Redirect / prompt if guest
  if (!user) {
    const currentRedirect = encodeURIComponent(`/report?type=${type}`);
    return (
      <div className="container" style={{ padding: '1.5rem 1rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
          <AlertCircle size={44} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.6rem' }}>Sign In or Register to Report</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Create a free student account in seconds or sign in to post what you lost or picked up on campus.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '340px', margin: '0 auto' }}>
            <Link to={`/register?redirect=${currentRedirect}`} className="btn btn-primary" style={{ width: '100%' }}>
              <UserPlus size={18} /> Register New Account
            </Link>
            <Link to={`/login?redirect=${currentRedirect}`} className="btn btn-outline" style={{ width: '100%' }}>
              <LogIn size={18} /> Log In (Existing or Demo Account)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Frontend validation
    if (!title || title.trim().length < 3) {
      setError('Please provide a specific title (at least 3 characters).');
      return;
    }
    if (!publicDescription || publicDescription.trim().length < 10) {
      setError('Please provide a general public description (at least 10 characters).');
      return;
    }
    if (!location) {
      setError('Please specify the campus location.');
      return;
    }
    if (!dateIncident) {
      setError('Please specify the incident date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          title: title.trim(),
          category,
          campus_location: location,
          date_incident: dateIncident,
          public_description: publicDescription.trim(),
          identifying_details: type === 'found' ? identifyingDetails.trim() : null,
          image_url: imageUrl.trim() || null
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to submit report.');
      }

      setSuccessMsg('Report submitted successfully! Redirecting...');
      setTimeout(() => {
        navigate(`/items/${data.item.id}`);
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '780px', padding: '1.25rem 1rem' }}>
      <div className="card">
        
        <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem' }}>
          <h1 style={{ fontSize: '1.6rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={24} color="var(--primary)" /> Report Lost or Picked Item
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Submit a lost or found report to the UCU Central Registry from your phone or computer.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} />
            <div>{error}</div>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} />
            <div>{successMsg}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          
          {/* Report Type Switcher */}
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '1rem' }}>
              What happened? <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
              <button
                type="button"
                className={`btn ${type === 'found' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.2rem', height: 'auto', border: type === 'found' ? '2px solid var(--primary)' : '2px solid var(--border)' }}
                onClick={() => setType('found')}
              >
                <span style={{ fontSize: '1rem', fontWeight: 700 }}>🔍 I Picked / Found</span>
                <span style={{ fontSize: '0.74rem', opacity: 0.9 }}>I picked up an item</span>
              </button>

              <button
                type="button"
                className={`btn ${type === 'lost' ? 'btn-secondary' : 'btn-outline'}`}
                style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.2rem', height: 'auto', border: type === 'lost' ? '2px solid var(--secondary)' : '2px solid var(--border)' }}
                onClick={() => setType('lost')}
              >
                <span style={{ fontSize: '1rem', fontWeight: 700 }}>⚠️ I Lost an Item</span>
                <span style={{ fontSize: '0.74rem', opacity: 0.9 }}>I misplaced my item</span>
              </button>
            </div>
          </div>

          {/* Safety Reminder for Found Items */}
          {type === 'found' && (
            <div className="alert alert-warning" style={{ margin: '1.25rem 0' }}>
              <ShieldAlert size={22} style={{ flexShrink: 0 }} />
              <div>
                <strong>Confidentiality Policy (UCU Guidelines):</strong>
                <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  Keep distinctive secret markings (engravings, serial numbers, specific stickers, or private inscriptions) <strong>out of the public description and photos</strong>. Enter them in the green confidential field below so genuine owners can be verified.
                </div>
              </div>
            </div>
          )}

          {/* Title */}
          <div className="form-group">
            <label htmlFor="item_title" className="form-label">
              Item Name / Title <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              id="item_title"
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'found' ? 'e.g. Set of Keys with Blue Keyring' : 'e.g. Lost HP Laptop Charger'}
              required
              aria-required="true"
            />
            <span className="form-hint">Brief, recognizable headline. Minimum 3 characters.</span>
          </div>

          {/* Category & Location */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="category_select" className="form-label">
                Category <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <select
                id="category_select"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location_select" className="form-label">
                Campus Location <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <select
                id="location_select"
                className="form-select"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              >
                {CAMPUS_LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="form-group">
            <label htmlFor="date_incident" className="form-label">
              Date {type === 'found' ? 'Picked / Found' : 'Lost'} <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              id="date_incident"
              type="date"
              className="form-input"
              value={dateIncident}
              onChange={(e) => setDateIncident(e.target.value)}
              required
            />
          </div>

          {/* Mobile Camera / Gallery Upload + Optional URL */}
          <div className="form-group" style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
            <label className="form-label" style={{ marginBottom: '0.5rem' }}>
              Item Photograph (Optional)
            </label>

            {/* Hidden file inputs for Camera and Gallery */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoSelect}
              style={{ display: 'none' }}
              aria-label="Take photo with phone camera"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              style={{ display: 'none' }}
              aria-label="Choose photo from phone gallery"
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={uploadingPhoto}
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera size={16} /> {uploadingPhoto ? 'Processing...' : 'Take Photo'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={uploadingPhoto}
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={16} /> Choose from Phone
              </button>
            </div>

            {imageUrl && (
              <div style={{ position: 'relative', marginBottom: '0.75rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', backgroundColor: '#ffffff' }}>
                <img
                  src={imageUrl}
                  alt="Selected item preview"
                  style={{ width: '100%', maxHeight: '220px', objectFit: 'contain', display: 'block' }}
                />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  aria-label="Remove photo"
                  className="btn btn-sm btn-danger"
                  style={{ position: 'absolute', top: '8px', right: '8px', padding: '0.3rem 0.55rem', minHeight: 'auto' }}
                >
                  <X size={14} /> Remove
                </button>
              </div>
            )}

            <label htmlFor="image_url" className="form-label" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Or paste an image URL
            </label>
            <input
              id="image_url"
              type="url"
              className="form-input"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/item.jpg"
            />
          </div>

          {/* Public Description */}
          <div className="form-group">
            <label htmlFor="public_description" className="form-label">
              Public Description <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              id="public_description"
              rows="3"
              className="form-textarea"
              value={publicDescription}
              onChange={(e) => setPublicDescription(e.target.value)}
              placeholder="General appearance visible to everyone on campus (e.g. Blue oval keyring with brass keys found beneath chair in N5B lecture hall)."
              required
            />
            <span className="form-hint">Visible to all campus students. Do NOT put your personal phone number or secret identifying marks here.</span>
          </div>

          {/* Confidential Field for Found Items */}
          {type === 'found' && (
            <div className="form-group" style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', padding: '1rem', borderRadius: '10px' }}>
              <label htmlFor="identifying_details" className="form-label" style={{ color: '#166534', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Lock size={16} /> Confidential Identifying Details (Private to Administrator &amp; You)
              </label>
              <textarea
                id="identifying_details"
                rows="3"
                className="form-textarea"
                value={identifyingDetails}
                onChange={(e) => setIdentifyingDetails(e.target.value)}
                placeholder="Example: The back of the blue keyring is inscribed with 'Okello K. - Room 14 Premium Hostel'. There is also a small red key."
                style={{ backgroundColor: '#ffffff' }}
              />
              <span className="form-hint" style={{ color: '#15803d' }}>
                🛡️ Never visible on public listings. Used exclusively by the administrator to verify ownership claims.
              </span>
            </div>
          )}

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-outline"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || uploadingPhoto}
            >
              {submitting ? 'Submitting Report...' : `Publish ${type === 'found' ? 'Picked / Found' : 'Lost'} Report`}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
