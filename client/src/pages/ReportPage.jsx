import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  PlusCircle, 
  ShieldAlert, 
  Lock, 
  AlertCircle, 
  CheckCircle2, 
  MapPin, 
  Tag, 
  Calendar, 
  Camera 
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

export default function ReportPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [type, setType] = useState('found');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Keys');
  const [location, setLocation] = useState('N5B Lecture Hall');
  const [dateIncident, setDateIncident] = useState(new Date().toISOString().split('T')[0]);
  const [publicDescription, setPublicDescription] = useState('');
  const [identifyingDetails, setIdentifyingDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Redirect if guest
  if (!user) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <AlertCircle size={44} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '0.75rem' }}>Sign In Required</h2>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
            You must be logged in as a UCU student or staff member to report a lost or found item.
          </p>
          <button onClick={() => navigate('/login')} className="btn btn-primary">
            Log In with Student Account
          </button>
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
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '780px', padding: '2rem 1.25rem' }}>
      <div className="card" style={{ padding: '2rem' }}>
        
        <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={26} color="var(--primary)" /> Report an Item
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.925rem', marginTop: '0.25rem' }}>
            Submit a lost or found report to the UCU Central Registry.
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
              Report Type <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                type="button"
                className={`btn ${type === 'found' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', height: 'auto', border: type === 'found' ? '2px solid var(--primary)' : '2px solid var(--border)' }}
                onClick={() => setType('found')}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>🔍 I Found an Item</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>I picked up an item and want to hand it over</span>
              </button>

              <button
                type="button"
                className={`btn ${type === 'lost' ? 'btn-secondary' : 'btn-outline'}`}
                style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', height: 'auto', border: type === 'lost' ? '2px solid var(--secondary)' : '2px solid var(--border)' }}
                onClick={() => setType('lost')}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>⚠️ I Lost an Item</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>I misplaced my belongings on campus</span>
              </button>
            </div>
          </div>

          {/* Safety Reminder for Found Items */}
          {type === 'found' && (
            <div className="alert alert-warning" style={{ margin: '1.5rem 0' }}>
              <ShieldAlert size={22} style={{ flexShrink: 0 }} />
              <div>
                <strong>Confidentiality Policy (UCU Guidelines):</strong>
                <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  Please keep distinctive secret markings (such as engravings, serial numbers, specific stickers, or private inscriptions) <strong>out of the public description and photos</strong>. Record them in the confidential field below so genuine owners can be verified.
                </div>
              </div>
            </div>
          )}

          {/* Title */}
          <div className="form-group">
            <label htmlFor="item_title" className="form-label">
              Item Title <span style={{ color: 'var(--danger)' }}>*</span>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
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

          {/* Date & Photo URL */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="date_incident" className="form-label">
                Date {type === 'found' ? 'Found' : 'Lost'} <span style={{ color: 'var(--danger)' }}>*</span>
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

            <div className="form-group">
              <label htmlFor="image_url" className="form-label">
                Optional Photograph URL
              </label>
              <input
                id="image_url"
                type="url"
                className="form-input"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/item.jpg"
              />
              <span className="form-hint">Paste an image link, or leave blank if none.</span>
            </div>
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
            <div className="form-group" style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', padding: '1.25rem', borderRadius: '10px' }}>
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
                🛡️ This information is NEVER visible on public listings. It is used exclusively by the administrator to cross-check ownership claims!
              </span>
            </div>
          )}

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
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
              disabled={submitting}
            >
              {submitting ? 'Submitting Report...' : `Publish ${type === 'found' ? 'Found' : 'Lost'} Report`}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
