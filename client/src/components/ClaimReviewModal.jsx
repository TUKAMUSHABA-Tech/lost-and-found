import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, XCircle, AlertCircle, X } from 'lucide-react';

export default function ClaimReviewModal({ claim, token, onClose, onSuccess }) {
  const [decision, setDecision] = useState('approve');
  const [adminNotes, setAdminNotes] = useState(
    'Claim approved. Please collect your item from the Departmental Office in N5B (Mon-Fri 8:30 AM - 4:30 PM). Bring your student identity card for physical handover.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!claim) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!adminNotes || adminNotes.trim().length < 5) {
      setError('Please provide decision instructions or a reason (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/claims/${claim.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          decision,
          admin_notes: adminNotes.trim()
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to record claim review decision.');

      if (onSuccess) onSuccess(decision, data.claim);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
      <div className="modal-content" style={{ maxWidth: '640px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          <h2 id="review-modal-title" style={{ fontSize: '1.25rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={22} color="#b91c1c" /> Claim Review — #{claim.id}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', padding: '0.25rem' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Target Item */}
        <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.15rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>
            Target {claim.item_type === 'lost' ? 'Lost' : 'Found'} Item
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary)' }}>{claim.item_title}</div>
          <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Claimant: {claim.claimant_name}{claim.claimant_email ? ` (${claim.claimant_email})` : ''}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} />
            <div>{error}</div>
          </div>
        )}

        {/* Side-by-side verification comparison */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.85rem', marginBottom: '1.25rem' }}>
          <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', padding: '0.85rem', borderRadius: '8px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
              <Lock size={14} /> Reporter&apos;s Confidential Identifying Details:
            </div>
            <div style={{ fontSize: '0.9rem', color: '#14532d', fontWeight: 600 }}>
              {claim.identifying_details || 'No private markings recorded on file.'}
            </div>
          </div>

          <div style={{ backgroundColor: '#eff6ff', border: '1.5px solid #93c5fd', padding: '0.85rem', borderRadius: '8px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e40af', marginBottom: '0.3rem' }}>
              Claimant&apos;s Submitted Proof:
            </div>
            <div style={{ fontSize: '0.9rem', color: '#1e3a8a', fontStyle: 'italic' }}>
              &ldquo;{claim.claim_evidence}&rdquo;
            </div>
          </div>
        </div>

        {/* Review Decision Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Review Decision</label>
            <div className="form-grid-2">
              <button
                type="button"
                className={`btn ${decision === 'approve' ? 'btn-success' : 'btn-outline'}`}
                onClick={() => {
                  setDecision('approve');
                  setAdminNotes(
                    'Claim approved. Please collect your item from the Departmental Office in N5B (Mon-Fri 8:30 AM - 4:30 PM). Bring your student identity card for physical handover.'
                  );
                }}
              >
                <CheckCircle2 size={16} /> Approve for Collection
              </button>
              <button
                type="button"
                className={`btn ${decision === 'reject' ? 'btn-danger' : 'btn-outline'}`}
                onClick={() => {
                  setDecision('reject');
                  setAdminNotes(
                    'Claim declined. The submitted evidence does not match the confidential identifying marks on file. Please contact the administrator if you have further proof.'
                  );
                }}
              >
                <XCircle size={16} /> Reject Claim
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="review_admin_notes" className="form-label">
              Administrative Feedback &amp; Collection Instructions <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              id="review_admin_notes"
              rows="3"
              className="form-textarea"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              required
            />
            <span className="form-hint">This decision and instruction message is displayed to the student in My Claims.</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" onClick={onClose} className="btn btn-outline" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Recording...' : 'Submit Review Decision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
