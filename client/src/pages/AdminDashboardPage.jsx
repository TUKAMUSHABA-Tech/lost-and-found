import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Database, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Eye, 
  Lock, 
  Search, 
  ArrowRight,
  PackageCheck
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, token, isAdmin } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [storageMode, setStorageMode] = useState('');
  const [claims, setClaims] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review Modal State
  const [reviewingClaim, setReviewingClaim] = useState(null);
  const [decision, setDecision] = useState('approve');
  const [adminNotes, setAdminNotes] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Stats
      const statsRes = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
        setStorageMode(statsData.storageMode);
      }

      // 2. Claims
      const claimsRes = await fetch('/api/admin/claims', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const claimsData = await claimsRes.json();
      if (claimsData.success) {
        setClaims(claimsData.claims);
      }

      // 3. Items
      const itemsRes = await fetch('/api/items', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const itemsData = await itemsRes.json();
      if (itemsData.success) {
        setItems(itemsData.items);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && token) {
      fetchAdminData();
    }
  }, [isAdmin, token]);

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Administrator Access Denied</h2>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
            This portal is restricted to authorized UCU Lost and Found Administrators.
          </p>
          <Link to="/" className="btn btn-primary">Return to Homepage</Link>
        </div>
      </div>
    );
  }

  const openReviewModal = async (claim) => {
    try {
      // Fetch full claim details with item's confidential clues
      const res = await fetch(`/api/claims/${claim.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setReviewingClaim(data.claim);
        setDecision('approve');
        setAdminNotes(
          `Claim approved. Please collect your item from the Departmental Office in N5B (Mon-Fri 8:30 AM - 4:30 PM). Bring your student identity card for physical handover.`
        );
      }
    } catch (e) {
      alert('Error fetching claim: ' + e.message);
    }
  };

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    if (!adminNotes || adminNotes.trim().length < 5) {
      alert('Please provide decision instructions/reason (at least 5 characters).');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/admin/claims/${reviewingClaim.id}/review`, {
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
      if (!data.success) throw new Error(data.error);

      alert(`Claim #${reviewingClaim.id} successfully marked as ${decision === 'approve' ? 'Approved for Collection' : 'Rejected'}.`);
      setReviewingClaim(null);
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleConfirmItemReturn = async (itemId) => {
    if (!window.confirm('Confirm that the owner has physically collected this item and verified their identity? This will close all claims permanently.')) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/items/${itemId}/confirm-return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes: 'Physically collected at N5B office with student ID verification.' })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      alert('Item marked as returned and closed.');
      fetchAdminData();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.25rem' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={32} color="#b91c1c" /> UCU Administrator Console
          </h1>
          <p style={{ color: 'var(--text-light)', marginTop: '0.25rem' }}>
            Review student ownership claims, compare private evidence, and confirm item handovers.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem' }}>
          <Database size={16} color="var(--primary)" />
          <span>Storage Engine: <strong>{storageMode === 'mysql' ? 'MySQL Database (ucu_lost_found)' : 'Persistent Local Storage'}</strong></span>
        </div>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--primary)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Total Catalogued</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{stats.total}</div>
          </div>
          <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid #0284c7' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Found Items</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0284c7' }}>{stats.found_count}</div>
          </div>
          <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid #b91c1c' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Lost Notices</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#b91c1c' }}>{stats.lost_count}</div>
          </div>
          <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid #d97706' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Pending Claims</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#d97706' }}>{stats.pending_claims}</div>
          </div>
          <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Safely Returned</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#16a34a' }}>{stats.returned_count}</div>
          </div>
        </div>
      )}

      {/* Claims Management Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} /> Submitted Student Ownership Claims ({claims.length})
        </h2>

        {claims.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
            No claims have been submitted yet.
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>Claim ID</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Item</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Claimant</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Submitted Evidence</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>#{c.id}</td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                        <span className={`badge ${c.item_type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                          {c.item_type === 'lost' ? 'Lost' : 'Found'}
                        </span>
                        <Link to={`/items/${c.item_id}`} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                          {c.item_title}
                        </Link>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{c.item_location}</div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{c.claimant_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{c.claimant_student_id} • {c.contact_phone || c.claimant_email}</div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', maxWidth: '320px' }}>
                      <div style={{ fontSize: '0.85rem', color: '#334155', fontStyle: 'italic', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        "{c.claim_evidence}"
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      {c.status === 'pending' && <span className="badge badge-claimed">Pending Review</span>}
                      {c.status === 'approved' && <span className="badge badge-open">Approved</span>}
                      {c.status === 'rejected' && <span className="badge badge-lost">Rejected</span>}
                      {c.status === 'completed' && <span className="badge badge-returned">Returned</span>}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => openReviewModal(c)}
                        className="btn btn-primary btn-sm"
                      >
                        Review Evidence
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Item Returns Quick Actions Section */}
      <section>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PackageCheck size={20} /> Items Approved for Collection / Pending Handover
        </h2>

        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Item ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Title</th>
                <th style={{ padding: '0.85rem 1rem' }}>Type</th>
                <th style={{ padding: '0.85rem 1rem' }}>Location</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Handover Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>#{item.id}</td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{item.title}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                      {item.type}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{item.campus_location}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    {item.status === 'open' && <span className="badge badge-open">Open</span>}
                    {item.status === 'claimed_pending_review' && <span className="badge badge-claimed">Pending Claim</span>}
                    {item.status === 'approved_for_collection' && <span className="badge" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>Approved for Collection</span>}
                    {item.status === 'returned' && <span className="badge badge-returned">Returned</span>}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    {item.status !== 'returned' ? (
                      <button
                        onClick={() => handleConfirmItemReturn(item.id)}
                        className="btn btn-success btn-sm"
                      >
                        <CheckCircle2 size={14} /> Confirm Handover
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
                        ✓ Returned
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Review Modal Dialog */}
      {reviewingClaim && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
          <div className="modal-content" style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h2 id="review-modal-title" style={{ fontSize: '1.25rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={22} color="#b91c1c" /> Review Claim #{reviewingClaim.id}
              </h2>
              <button onClick={() => setReviewingClaim(null)} className="btn btn-sm btn-outline">Close</button>
            </div>

            {/* Target Item */}
            <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>
                Target {reviewingClaim.item_type === 'lost' ? 'Lost' : 'Found'} Item
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary)' }}>{reviewingClaim.item_title}</div>
              <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Claimant: {reviewingClaim.claimant_name} ({reviewingClaim.claimant_email})</div>
            </div>

            {/* Side-by-side verification comparison */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              
              {/* Reporter's Confidential Clue */}
              <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                  <Lock size={14} /> Reporter's Confidential Identifying Details:
                </div>
                <div style={{ fontSize: '0.9rem', color: '#14532d', fontWeight: 600 }}>
                  {reviewingClaim.identifying_details || 'No private markings recorded by finder.'}
                </div>
              </div>

              {/* Claimant's Proof */}
              <div style={{ backgroundColor: '#eff6ff', border: '1.5px solid #93c5fd', padding: '0.85rem', borderRadius: '8px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e40af', marginBottom: '0.3rem' }}>
                  Claimant's Submitted Proof:
                </div>
                <div style={{ fontSize: '0.9rem', color: '#1e3a8a', fontStyle: 'italic' }}>
                  "{reviewingClaim.claim_evidence}"
                </div>
              </div>
            </div>

            {/* Review Decision Form */}
            <form onSubmit={handleDecisionSubmit}>
              
              <div className="form-group">
                <label className="form-label">Review Decision</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className={`btn ${decision === 'approve' ? 'btn-success' : 'btn-outline'}`}
                    onClick={() => {
                      setDecision('approve');
                      setAdminNotes('Claim approved. Please collect your item from the Departmental Office in N5B (Mon-Fri 8:30 AM - 4:30 PM). Bring your student identity card for physical handover.');
                    }}
                  >
                    <CheckCircle2 size={16} /> Approve for Collection
                  </button>
                  <button
                    type="button"
                    className={`btn ${decision === 'reject' ? 'btn-danger' : 'btn-outline'}`}
                    onClick={() => {
                      setDecision('reject');
                      setAdminNotes('Claim declined. The submitted evidence does not match the confidential identifying marks on file. Please contact the administrator if you have further proof.');
                    }}
                  >
                    <XCircle size={16} /> Reject Claim
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="admin_notes" className="form-label">
                  Administrative Feedback &amp; Collection Instructions <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <textarea
                  id="admin_notes"
                  rows="3"
                  className="form-textarea"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  required
                />
                <span className="form-hint">This response will be visible to the student in their My Claims dashboard.</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setReviewingClaim(null)} className="btn btn-outline" disabled={submittingReview}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Recording...' : 'Submit Decision'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
