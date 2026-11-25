import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ClaimModal from '../components/ClaimModal';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [confirmingReturn, setConfirmingReturn] = useState(false);

  const fetchItem = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/items/${id}`, { headers });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to load item details.');
      }
      setItem(data.item);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id, token]);

  const handleConfirmReturn = async () => {
    if (!window.confirm('Are you sure you want to mark this item as confirmed returned to its owner? This will close all claims permanently.')) {
      return;
    }
    setConfirmingReturn(true);
    try {
      const res = await fetch(`/api/admin/items/${item.id}/confirm-return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notes: 'Handed over and verified in office.' })
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to confirm return.');
      }
      alert('Item marked as returned successfully!');
      fetchItem();
    } catch (e) {
      alert(e.message);
    } finally {
      setConfirmingReturn(false);
    }
  };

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
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {item.type === 'found' && item.status !== 'returned' && !isOwner && (
              <button
                onClick={() => setShowClaimModal(true)}
                className="btn btn-primary"
              >
                <ShieldCheck size={18} /> Submit Ownership Claim
              </button>
            )}

            {isAdmin && item.status !== 'returned' && (
              <button
                onClick={handleConfirmReturn}
                className="btn btn-success"
                disabled={confirmingReturn}
              >
                <CheckCircle2 size={18} /> Confirm Handover &amp; Return
              </button>
            )}

            {isAdmin && (
              <Link to="/admin" className="btn btn-outline">
                Admin Console
              </Link>
            )}
          </div>
        </div>

      </div>

      {showClaimModal && (
        <ClaimModal
          item={item}
          onClose={() => setShowClaimModal(false)}
          onSuccess={() => {
            alert('Your ownership claim has been submitted.');
            fetchItem();
          }}
        />
      )}
    </div>
  );
}
