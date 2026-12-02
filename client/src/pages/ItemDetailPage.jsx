import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ClaimModal from '../components/ClaimModal';
import ClaimReviewModal from '../components/ClaimReviewModal';
import ConfirmReturnModal from '../components/ConfirmReturnModal';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Tag, 
  ShieldAlert, 
  Lock, 
  CheckCircle2, 
  Clock, 
  User, 
  ShieldCheck, 
  ExternalLink 
} from 'lucide-react';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, isAdmin } = useAuth();

  const [item, setItem] = useState(null);
  const [claimSummaries, setClaimSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [reviewingClaim, setReviewingClaim] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const fetchItem = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [res, claimsRes] = await Promise.all([
        fetch(`/api/items/${id}`, { headers }),
        fetch(`/api/claims/item/${id}/summary`, { headers })
      ]);
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to load item details.');
      }
      setItem(data.item);

      const claimsData = await claimsRes.json();
      if (claimsData.success) {
        setClaimSummaries(claimsData.claims || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id, token]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ marginTop: '1rem', color: 'var(--text-light)' }}>Loading item details...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Item Not Found</h2>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>{error || 'The requested item report does not exist or has been removed.'}</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Return to Listings
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && user.id === item.user_id;
  const canSeePrivateDetails = isAdmin || isOwner;

  return (
    <div className="container" style={{ maxWidth: '900px', padding: '2rem 1.25rem' }}>
      
      {/* Back Link */}
      <Link 
        to="/" 
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, marginBottom: '1.5rem' }}
      >
        <ArrowLeft size={18} /> Back to All Listings
      </Link>

      <div className="card" style={{ padding: '2rem' }}>
        
        {/* Header Badges */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
              {item.type === 'lost' ? '⚠️ Lost Item Report' : '🔍 Found Item Report'}
            </span>
            <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}>
              Report #{item.id}
            </span>
          </div>

          <div>
            {item.status === 'open' && <span className="badge badge-open">● Status: Open</span>}
            {item.status === 'claimed_pending_review' && <span className="badge badge-claimed">⏱ Status: Claim Pending Review</span>}
            {item.status === 'approved_for_collection' && <span className="badge" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>📦 Status: Approved for Collection</span>}
            {item.status === 'returned' && <span className="badge badge-returned"><CheckCircle2 size={13} /> Status: Returned to Owner</span>}
          </div>
        </div>

        {/* Title */}
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--primary)' }}>
          {item.title}
        </h1>

        {/* Metadata bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', padding: '0.85rem 1rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369a1', fontWeight: 600 }}>
            <MapPin size={17} /> <span>{item.campus_location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
            <Calendar size={17} /> <span>Incident Date: {item.date_incident}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
            <Tag size={17} /> <span>Category: {item.category}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
            <User size={17} /> <span>Reported by: {item.reporter_name}</span>
          </div>
        </div>

        {/* Photograph */}
        {item.image_url && (
          <div style={{ marginBottom: '1.5rem', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)', maxHeight: '420px', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'center' }}>
            <img 
              src={item.image_url} 
              alt={item.title} 
              style={{ maxWidth: '100%', maxHeight: '420px', objectFit: 'contain' }}
            />
          </div>
        )}

        {/* Public Description */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
            Public Description
          </h2>
          <p style={{ color: 'var(--text-main)', fontSize: '1rem', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
            {item.public_description}
          </p>
        </div>

        {/* Confidential Section */}
        {item.type === 'found' && (
          <div style={{ marginBottom: '2rem' }}>
            {canSeePrivateDetails ? (
              <div style={{ backgroundColor: '#ecfdf5', border: '1.5px solid #a7f3d0', borderRadius: '10px', padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#065f46', fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                  <ShieldCheck size={20} />
                  <span>Confidential Identifying Details (Authorized Access Only)</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#047857', marginBottom: '0.75rem' }}>
                  Visible exclusively to you ({isAdmin ? 'Administrator' : 'Reporter'}) to compare against student ownership claims.
                </div>
                <div style={{ backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: '6px', border: '1px solid #d1fae5', color: '#0f172a', fontWeight: 500, fontStyle: 'italic' }}>
                  {item.identifying_details || 'No additional private markings recorded.'}
                </div>
              </div>
            ) : (
              <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Lock size={20} color="#0284c7" />
                <div style={{ fontSize: '0.875rem', color: '#0369a1' }}>
                  <strong>Owner Verification Safeguard:</strong> Identifying inscriptions and distinguishing details have been kept private. To claim this item, submit your proof of ownership below.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Panel */}
        <div style={{ borderTop: '2px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          
          <div>
            {item.status === 'returned' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 700 }}>
                <CheckCircle2 size={20} />
                <span>This item has been successfully collected and confirmed returned.</span>
              </div>
            )}
            {item.status !== 'returned' && item.type === 'found' && isOwner && (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                You reported this found item. The campus administrator will review submitted ownership claims.
              </div>
            )}
            {item.status !== 'returned' && item.type === 'lost' && isOwner && (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                You reported this lost item. Any user who finds it can submit a claim below for administrator verification.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {item.status !== 'returned' && !isOwner && (
              <button
                onClick={() => {
                  if (!user) {
                    navigate(`/login?redirect=${encodeURIComponent(`/items/${item.id}`)}`);
                    return;
                  }
                  setShowClaimModal(true);
                }}
                className={`btn ${item.type === 'lost' ? 'btn-secondary' : 'btn-primary'}`}
              >
                <ShieldCheck size={18} /> {item.type === 'lost' ? 'Claim / Report Found' : 'Submit Ownership Claim'}
              </button>
            )}

            {isAdmin && item.status !== 'returned' && (
              <button
                onClick={() => setShowReturnModal(true)}
                className="btn btn-success"
              >
                <CheckCircle2 size={18} /> Confirm Handover &amp; Return
              </button>
            )}

            {isAdmin && (
              <Link to="/admin" className="btn btn-outline">
                Claim Review &amp; Return Console
              </Link>
            )}
          </div>
        </div>

        {actionNotice && (
          <div className="alert alert-success" role="status" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <CheckCircle2 size={18} />
            <div>{actionNotice}</div>
          </div>
        )}

      </div>

      {/* Claims & Verification Activity (Visible to Admin & Other Users; evidence stays private) */}
      <section className="card" style={{ marginTop: '1.5rem', padding: '1.75rem' }} aria-labelledby="claims-activity-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <h2 id="claims-activity-heading" style={{ fontSize: '1.25rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} /> Claims &amp; Verification Activity ({claimSummaries.length})
          </h2>
          {isAdmin && (
            <Link to="/admin" className="btn btn-outline btn-sm">
              Open Claim Review &amp; Return Console
            </Link>
          )}
        </div>

        {claimSummaries.length === 0 ? (
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
            No claims have been submitted for this {item.type} item yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {claimSummaries.map((c) => (
              <div
                key={c.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1rem',
                  backgroundColor: '#f8fafc'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
                    Claim #{c.id} by {c.claimant_name} {c.is_my_claim && <span style={{ color: '#15803d', fontSize: '0.8rem' }}>(You)</span>}
                  </div>
                  <div>
                    {c.status === 'pending' && <span className="badge badge-claimed">Pending Review</span>}
                    {c.status === 'approved' && <span className="badge badge-open">Approved for Collection</span>}
                    {c.status === 'rejected' && <span className="badge badge-lost">Rejected</span>}
                    {c.status === 'completed' && <span className="badge badge-returned">Collected &amp; Returned</span>}
                  </div>
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: c.claim_evidence ? '0.6rem' : 0 }}>
                  Submitted on {new Date(c.created_at).toLocaleDateString()}
                </div>

                {c.claim_evidence ? (
                  <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border)', borderRadius: '6px', padding: '0.75rem', fontSize: '0.875rem', color: '#1e293b' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--primary)', marginBottom: '0.2rem' }}>
                      {isAdmin ? 'Submitted Verification Evidence (Admin View):' : 'Your Submitted Verification Evidence:'}
                    </div>
                    <div style={{ fontStyle: 'italic' }}>"{c.claim_evidence}"</div>
                    {c.contact_phone && (
                      <div style={{ marginTop: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Contact: <strong>{c.contact_phone}</strong>
                      </div>
                    )}
                    {c.admin_notes && (
                      <div style={{ marginTop: '0.5rem', paddingTop: '0.45rem', borderTop: '1px dashed var(--border)', fontSize: '0.825rem', color: '#065f46' }}>
                        <strong>Admin Response:</strong> {c.admin_notes}
                      </div>
                    )}

                    {isAdmin && item.status !== 'returned' && (
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setReviewingClaim({
                            ...c,
                            item_title: item.title,
                            item_type: item.type,
                            identifying_details: item.identifying_details
                          })}
                        >
                          <ShieldCheck size={14} /> {c.status === 'pending' ? 'Review Claim (Approve / Reject)' : 'Edit Review Decision'}
                        </button>
                        {c.status === 'approved' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => setShowReturnModal(true)}
                          >
                            <CheckCircle2 size={14} /> Confirm Return
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ marginTop: '0.45rem', fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Lock size={12} /> Private verification evidence is visible only to the claimant and Campus Administrator.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {showClaimModal && (
        <ClaimModal
          item={item}
          onClose={() => setShowClaimModal(false)}
          onSuccess={() => {
            setActionNotice('Your claim has been submitted for administrator review.');
            fetchItem();
          }}
        />
      )}

      {reviewingClaim && (
        <ClaimReviewModal
          claim={reviewingClaim}
          token={token}
          onClose={() => setReviewingClaim(null)}
          onSuccess={(decision) => {
            setActionNotice(`Claim #${reviewingClaim.id} marked as ${decision === 'approve' ? 'Approved for Collection' : 'Rejected'}.`);
            fetchItem();
          }}
        />
      )}

      {showReturnModal && (
        <ConfirmReturnModal
          item={item}
          token={token}
          onClose={() => setShowReturnModal(false)}
          onSuccess={() => {
            setActionNotice('Item confirmed as returned and closed.');
            fetchItem();
          }}
        />
      )}
    </div>
  );
}
