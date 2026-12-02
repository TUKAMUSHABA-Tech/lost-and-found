import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ClaimReviewModal from '../components/ClaimReviewModal';
import ConfirmReturnModal from '../components/ConfirmReturnModal';
import {
  ShieldCheck,
  Database,
  CheckCircle2,
  Clock,
  AlertCircle,
  PackageCheck
} from 'lucide-react';

const CLAIM_FILTERS = [
  { key: 'all', label: 'All Claims' },
  { key: 'pending', label: 'Pending Review' },
  { key: 'approved', label: 'Approved (Ready for Return)' },
  { key: 'completed', label: 'Returned' },
  { key: 'rejected', label: 'Rejected' }
];

export default function AdminDashboardPage() {
  const { token, isAdmin } = useAuth();

  const [stats, setStats] = useState(null);
  const [storageMode, setStorageMode] = useState('');
  const [claims, setClaims] = useState([]);
  const [items, setItems] = useState([]);
  const [claimFilter, setClaimFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Modal state
  const [reviewingClaim, setReviewingClaim] = useState(null);
  const [returningItem, setReturningItem] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, claimsRes, itemsRes] = await Promise.all([
        fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/claims', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/items', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
        setStorageMode(statsData.storageMode);
      }

      const claimsData = await claimsRes.json();
      if (claimsData.success) {
        setClaims(claimsData.claims);
      }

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
      <div className="container" style={{ padding: '2.5rem 1rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 1rem' }} />
          <h1 style={{ fontSize: '1.5rem', color: 'var(--danger)', marginBottom: '0.5rem' }}>
            Administrator Access Required
          </h1>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
            Claim review and return confirmation are restricted to authorized UCU Lost and Found Administrators.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary">Sign In as Admin</Link>
            <Link to="/" className="btn btn-outline">Return to Homepage</Link>
          </div>
        </div>
      </div>
    );
  }

  const openReviewModal = async (claim) => {
    setError('');
    try {
      const res = await fetch(`/api/claims/${claim.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setReviewingClaim(data.claim);
      } else {
        setError(data.error || 'Failed to load claim details.');
      }
    } catch (e) {
      setError('Error fetching claim: ' + e.message);
    }
  };

  const renderClaimStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-claimed">Pending Review</span>;
      case 'approved':
        return <span className="badge badge-open">Approved for Collection</span>;
      case 'rejected':
        return <span className="badge badge-lost">Rejected</span>;
      case 'completed':
        return <span className="badge badge-returned">Returned</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const renderItemStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <span className="badge badge-open">Open</span>;
      case 'claimed_pending_review':
        return <span className="badge badge-claimed">Pending Claim</span>;
      case 'approved_for_collection':
        return <span className="badge" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>Approved for Collection</span>;
      case 'returned':
        return <span className="badge badge-returned">Returned</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const filteredClaims = claimFilter === 'all'
    ? claims
    : claims.filter((c) => c.status === claimFilter);

  return (
    <div className="container" style={{ padding: '1.5rem 1.25rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={30} color="#b91c1c" /> Claim Review &amp; Return Console
          </h1>
          <p style={{ color: 'var(--text-light)', marginTop: '0.25rem' }}>
            Review submitted claims, compare confidential evidence, approve or reject ownership, and confirm physical return.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.82rem' }}>
          <Database size={15} color="var(--primary)" />
          <span>Storage: <strong>{storageMode === 'mysql' ? 'MySQL (ucu_lost_found)' : 'Persistent Store'}</strong></span>
        </div>
      </div>

      {feedbackMsg && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} />
          <div>{feedbackMsg}</div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <AlertCircle size={18} />
          <div>{error}</div>
        </div>
      )}

      {/* Metrics Row */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.9rem', marginBottom: '2rem' }}>
          <div className="card" style={{ padding: '1.1rem', borderLeft: '4px solid var(--primary)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Total Catalogued</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--primary)' }}>{stats.total}</div>
          </div>
          <div className="card" style={{ padding: '1.1rem', borderLeft: '4px solid #0284c7' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Found Items</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0284c7' }}>{stats.found_count}</div>
          </div>
          <div className="card" style={{ padding: '1.1rem', borderLeft: '4px solid #b91c1c' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Lost Notices</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#b91c1c' }}>{stats.lost_count}</div>
          </div>
          <div className="card" style={{ padding: '1.1rem', borderLeft: '4px solid #d97706' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Pending Review</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#d97706' }}>{stats.pending_claims}</div>
          </div>
          <div className="card" style={{ padding: '1.1rem', borderLeft: '4px solid #16a34a' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Safely Returned</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#16a34a' }}>{stats.returned_count}</div>
          </div>
        </div>
      )}

      {/* Claim Review Section */}
      <section style={{ marginBottom: '2.5rem' }} aria-labelledby="claim-review-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <h2 id="claim-review-heading" style={{ fontSize: '1.35rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} /> Claim Review Queue ({filteredClaims.length})
          </h2>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }} role="tablist" aria-label="Filter claims by status">
            {CLAIM_FILTERS.map((f) => {
              const count = f.key === 'all' ? claims.length : claims.filter((c) => c.status === f.key).length;
              const active = claimFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setClaimFilter(f.key)}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
            Loading claims and items...
          </div>
        ) : filteredClaims.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
            No claims match the selected filter.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="card admin-desktop-table" style={{ padding: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>Claim ID</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Item</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Claimant</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Submitted Evidence</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Review &amp; Return</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClaims.map((c) => (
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
                      <td style={{ padding: '0.85rem 1rem', maxWidth: '300px' }}>
                        <div style={{ fontSize: '0.85rem', color: '#334155', fontStyle: 'italic', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          &ldquo;{c.claim_evidence}&rdquo;
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        {renderClaimStatusBadge(c.status)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.45rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {c.status === 'approved' && (
                            <button
                              type="button"
                              onClick={() => setReturningItem({ id: c.item_id, title: c.item_title })}
                              className="btn btn-success btn-sm"
                            >
                              <CheckCircle2 size={14} /> Confirm Return
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openReviewModal(c)}
                            className="btn btn-primary btn-sm"
                          >
                            {c.status === 'pending' ? 'Review Claim' : 'View / Edit Review'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="admin-mobile-cards">
              {filteredClaims.map((c) => (
                <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Claim #{c.id}</span>
                      <span className={`badge ${c.item_type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                        {c.item_type === 'lost' ? 'Lost' : 'Found'}
                      </span>
                    </div>
                    {renderClaimStatusBadge(c.status)}
                  </div>

                  <div>
                    <Link to={`/items/${c.item_id}`} style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1.02rem', textDecoration: 'none' }}>
                      {c.item_title}
                    </Link>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                      Claimant: <strong>{c.claimant_name}</strong> ({c.contact_phone || c.claimant_email})
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#f8fafc', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem', fontStyle: 'italic', color: '#334155' }}>
                    &ldquo;{c.claim_evidence}&rdquo;
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => openReviewModal(c)}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                    >
                      {c.status === 'pending' ? 'Review Claim' : 'View / Edit Review'}
                    </button>
                    {c.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => setReturningItem({ id: c.item_id, title: c.item_title })}
                        className="btn btn-success btn-sm"
                        style={{ flex: 1 }}
                      >
                        <CheckCircle2 size={14} /> Confirm Return
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Item Return Confirmation Section */}
      <section aria-labelledby="item-return-heading">
        <h2 id="item-return-heading" style={{ fontSize: '1.35rem', color: 'var(--primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PackageCheck size={20} /> Item Handover &amp; Return Confirmation
        </h2>

        {/* Desktop Table */}
        <div className="card admin-desktop-table" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Item ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Title</th>
                <th style={{ padding: '0.85rem 1rem' }}>Type</th>
                <th style={{ padding: '0.85rem 1rem' }}>Location</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Return Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>#{item.id}</td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>
                    <Link to={`/items/${item.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                      {item.title}
                    </Link>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                      {item.type}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{item.campus_location}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    {renderItemStatusBadge(item.status)}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    {item.status !== 'returned' ? (
                      <button
                        type="button"
                        onClick={() => setReturningItem(item)}
                        className="btn btn-success btn-sm"
                      >
                        <CheckCircle2 size={14} /> Confirm Return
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

        {/* Mobile Cards */}
        <div className="admin-mobile-cards">
          {items.map((item) => (
            <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Item #{item.id}</span>
                  <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>{item.type}</span>
                </div>
                {renderItemStatusBadge(item.status)}
              </div>
              <div>
                <Link to={`/items/${item.id}`} style={{ fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }}>
                  {item.title}
                </Link>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{item.campus_location}</div>
              </div>
              {item.status !== 'returned' ? (
                <button
                  type="button"
                  onClick={() => setReturningItem(item)}
                  className="btn btn-success btn-sm"
                  style={{ width: '100%' }}
                >
                  <CheckCircle2 size={15} /> Confirm Physical Return
                </button>
              ) : (
                <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700 }}>
                  ✓ Confirmed Returned
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Shared Claim Review Modal */}
      {reviewingClaim && (
        <ClaimReviewModal
          claim={reviewingClaim}
          token={token}
          onClose={() => setReviewingClaim(null)}
          onSuccess={(decision) => {
            setFeedbackMsg(
              `Claim #${reviewingClaim.id} marked as ${decision === 'approve' ? 'Approved for Collection' : 'Rejected'}.`
            );
            fetchAdminData();
          }}
        />
      )}

      {/* Shared Confirm Return Modal */}
      {returningItem && (
        <ConfirmReturnModal
          item={returningItem}
          token={token}
          onClose={() => setReturningItem(null)}
          onSuccess={() => {
            setFeedbackMsg(`Item #${returningItem.id} (${returningItem.title}) has been confirmed as returned and closed.`);
            fetchAdminData();
          }}
        />
      )}
    </div>
  );
}
