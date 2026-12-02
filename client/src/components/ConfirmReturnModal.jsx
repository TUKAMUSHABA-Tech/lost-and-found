import React, { useState } from 'react';
import { PackageCheck, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function ConfirmReturnModal({ item, token, onClose, onSuccess }) {
  const [notes, setNotes] = useState('Physically collected at N5B Departmental Office with student ID verification.');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!item) return null;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/items/${item.id}/confirm-return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes: notes.trim() || 'Item physically collected and confirmed returned.' })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to confirm return.');

      if (onSuccess) onSuccess(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="return-modal-title">
      <div className="modal-content" style={{ maxWidth: '540px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          <h2 id="return-modal-title" style={{ fontSize: '1.25rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PackageCheck size={22} color="#15803d" /> Confirm Collection &amp; Return
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close return modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', padding: '0.25rem' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '0.85rem 1rem', borderRadius: '8px', marginBottom: '1.15rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
            Item #{item.id} • Final Handover Confirmation
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#14532d' }}>{item.title}</div>
          <div style={{ fontSize: '0.825rem', color: '#15803d', marginTop: '0.25rem' }}>
            Marking this item as <strong>Returned</strong> permanently closes the listing and prevents further claims.
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleConfirm}>
          <div className="form-group">
            <label htmlFor="return_notes" className="form-label">
              Handover / Collection Notes
            </label>
            <textarea
              id="return_notes"
              rows="3"
              className="form-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified student ID S23B14/042 and signed collection register."
            />
            <span className="form-hint">Recorded on the approved claim for audit accountability.</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" onClick={onClose} className="btn btn-outline" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success" disabled={submitting}>
              <CheckCircle2 size={16} /> {submitting ? 'Confirming...' : 'Confirm Physical Return'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
