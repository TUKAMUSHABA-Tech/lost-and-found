import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ClaimModal({ item, onClose, onSuccess }) {
  const { user, token } = useAuth();
  const [evidence, setEvidence] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!item) return null;

  const isLostItem = item.type === 'lost';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (evidence.trim().length < 10) {
      setError('Please provide thorough ownership proof (at least 10 characters), such as identifying engravings or specific markings.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          item_id: item.id,
          claim_evidence: evidence.trim(),
          contact_phone: phone.trim()
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to submit ownership claim.');
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess(data.claim);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="claim-modal-title">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          <h2 id="claim-modal-title" style={{ fontSize: '1.25rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={22} color="var(--primary)" /> {isLostItem ? 'Claim / Respond to Lost Item' : 'Submit Ownership Claim'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', padding: '0.25rem' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Item Target Summary */}
        <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700 }}>
            {isLostItem ? 'Responding to Lost Item' : 'Claiming Found Item'}
          </div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--primary)' }}>
            {item.title}
          </div>
          <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            {isLostItem ? 'Location Lost' : 'Location Found'}: {item.campus_location} • Date: {item.date_incident}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} />
            <div>{error}</div>
          </div>
        )}

        {success ? (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} />
            <div>
              <strong>Claim Submitted Successfully!</strong>
              <div style={{ fontSize: '0.85rem' }}>The UCU Campus Administrator will review your submission and update the listing status.</div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="alert alert-info" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
              <div>
                <strong>{isLostItem ? 'Lost Item Claim / Match Verification:' : 'Confidential Ownership Verification:'}</strong>
                <div>
                  {isLostItem
                    ? 'Explain where and when you found this item, or provide identifying details so the Campus Administrator and owner can verify and coordinate safe handover.'
                    : 'Describe specific features that were intentionally omitted from the public photo/description (e.g. inscriptions, key count, scratches, background wallpaper, or internal contents). This evidence is kept completely private between you and the administrator.'}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="claim_evidence" className="form-label">
                {isLostItem ? 'Claim / Found Details & Verification' : 'Private Ownership Evidence'} <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <textarea
                id="claim_evidence"
                rows="4"
                className="form-textarea"
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder={isLostItem
                  ? "Example: I picked up these keys near N5B staircase after the 10 AM lecture. Keyring has room number 14 engraved on the back."
                  : "Example: The back of the blue keyring is inscribed with 'Okello K. - Room 14 Premium Hostel'. There is also a small red key."}
                required
                aria-required="true"
              />
              <span className="form-hint">Minimum 10 characters. Keep it detailed to ensure rapid approval.</span>
            </div>

            <div className="form-group">
              <label htmlFor="contact_phone" className="form-label">
                Contact Phone / WhatsApp
              </label>
              <input
                type="tel"
                id="contact_phone"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+256772123456"
              />
              <span className="form-hint">Used by the department office to notify you when approved for collection.</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button
                type="button"
                onClick={onClose}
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
                {submitting ? 'Submitting...' : 'Submit Confidential Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
