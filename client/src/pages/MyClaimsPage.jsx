import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileQuestion, CheckCircle2, Clock, XCircle, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';

export default function MyClaimsPage() {
  const { user, token } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchClaims = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/claims/my-claims', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setClaims(data.claims);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchClaims();
  }, [token]);

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="badge badge-claimed" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} /> Under Review
          </span>
        );
      case 'approved':
        return (
          <span className="badge" style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #86efac', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <CheckCircle2 size={14} /> Approved for Collection
          </span>
        );
      case 'rejected':
        return (
          <span className="badge badge-lost" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <XCircle size={14} /> Rejected
          </span>
        );
      case 'completed':
        return (
          <span className="badge badge-returned" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <CheckCircle2 size={14} /> Collected &amp; Returned
          </span>
        );
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.25rem', maxWidth: '900px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <FileQuestion size={28} /> My Ownership Claims
        </h1>
        <p style={{ color: 'var(--text-light)', marginTop: '0.25rem' }}>
          Track the status of your claims, review administrator decisions, and read collection instructions.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading your claims...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : claims.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <ShieldCheck size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No Active Claims</h3>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
            You haven't submitted any ownership claims yet. If you recognize a found item on campus, view its listing to submit proof of ownership.
          </p>
          <Link to="/" className="btn btn-primary">Browse Found Items</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {claims.map(claim => (
            <div key={claim.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                    <span className={`badge ${claim.item_type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                      {claim.item_type === 'lost' ? 'Lost Item' : 'Found Item'}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Claim #{claim.id} • Submitted on {new Date(claim.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.3rem', color: 'var(--primary)', margin: '0.2rem 0' }}>
                    {claim.item_title}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369a1', fontSize: '0.85rem' }}>
                    <MapPin size={14} /> <span>{claim.item_type === 'lost' ? 'Lost at' : 'Found at'}: {claim.item_location}</span>
                  </div>
                </div>

                <div>
                  {getStatusDisplay(claim.status)}
                </div>
              </div>

              {/* Submitted Evidence */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  Your Submitted Proof of Ownership:
                </div>
                <div style={{ backgroundColor: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem', fontStyle: 'italic', color: '#334155' }}>
                  "{claim.claim_evidence}"
                </div>
              </div>

              {/* Admin Feedback */}
              {claim.admin_notes && (
                <div style={{
                  backgroundColor: claim.status === 'approved' || claim.status === 'completed' ? '#ecfdf5' : '#fef2f2',
                  border: `1.5px solid ${claim.status === 'approved' || claim.status === 'completed' ? '#a7f3d0' : '#fecaca'}`,
                  borderRadius: '8px',
                  padding: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: claim.status === 'approved' || claim.status === 'completed' ? '#065f46' : '#991b1b', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ShieldCheck size={16} />
                    <span>Administrator Decision &amp; Instructions</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#1e293b', whiteSpace: 'pre-wrap' }}>
                    {claim.admin_notes}
                  </div>
                </div>
              )}

              {/* Action */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
                <Link to={`/items/${claim.item_id}`} className="btn btn-outline btn-sm">
                  View Original Listing <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
