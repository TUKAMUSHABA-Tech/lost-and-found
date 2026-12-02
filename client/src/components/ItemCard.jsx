import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, ShieldAlert, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ItemCard({ item, onClaimClick }) {
  const { user } = useAuth();
  const isOwner = user && user.id === item.user_id;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <span className="badge badge-open">● Open / Active</span>;
      case 'claimed_pending_review':
        return <span className="badge badge-claimed">⏱ Claim Under Review</span>;
      case 'approved_for_collection':
        return <span className="badge" style={{ backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fcd34d' }}>📦 Approved for Collection</span>;
      case 'returned':
        return <span className="badge badge-returned"><CheckCircle2 size={12} /> Returned to Owner</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Thumbnail */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '180px',
        backgroundColor: '#e2e8f0',
        borderRadius: '8px',
        overflow: 'hidden',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {item.image_url ? (
          <img 
            src={item.image_url} 
            alt={item.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            loading="lazy"
          />
        ) : (
          <div style={{ textAlign: 'center', color: '#64748b' }}>
            <Tag size={40} strokeWidth={1.5} />
            <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>No Photo Provided</div>
          </div>
        )}

        {/* Top Badges */}
        <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '0.4rem' }}>
          <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
            {item.type === 'lost' ? '⚠️ Lost Item' : '🔍 Found Item'}
          </span>
        </div>

        <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
          {getStatusBadge(item.status)}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '0.4rem' }}>
          <Tag size={14} /> <span>{item.category}</span>
          <span>•</span>
          <Calendar size={14} /> <span>{item.date_incident}</span>
        </div>

        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
          {item.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369a1', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.75rem' }}>
          <MapPin size={15} /> <span>{item.campus_location}</span>
        </div>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          marginBottom: '1rem',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {item.public_description}
        </p>

        {/* Confidential indicator / Claim count */}
        {item.type === 'found' && (
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1px dashed #cbd5e1',
            borderRadius: '6px',
            padding: '0.4rem 0.6rem',
            fontSize: '0.75rem',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            marginBottom: '0.75rem'
          }}>
            <Lock size={12} color="#0284c7" />
            <span>Verifying details are kept secret for private claim validation</span>
          </div>
        )}

        {item.claims_count > 0 && (
          <div style={{
            backgroundColor: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '6px',
            padding: '0.35rem 0.6rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: '#92400e',
            marginBottom: '0.75rem'
          }}>
            📋 {item.claims_count} {item.claims_count === 1 ? 'Claim' : 'Claims'} Submitted — View Details
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
          <Link 
            to={`/items/${item.id}`} 
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
          >
            Details <ArrowRight size={14} />
          </Link>

          {item.status !== 'returned' && !isOwner && (
            <button
              onClick={() => onClaimClick && onClaimClick(item)}
              className={`btn btn-sm ${item.type === 'lost' ? 'btn-secondary' : 'btn-primary'}`}
            >
              {item.type === 'lost' ? 'Claim / Found This' : 'Claim Ownership'}
            </button>
          )}

          {isOwner && (
            <span style={{ fontSize: '0.75rem', color: '#166534', alignSelf: 'center', fontWeight: 600 }}>
              ✓ Your Report
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
