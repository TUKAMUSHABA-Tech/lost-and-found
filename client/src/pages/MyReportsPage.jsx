import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FolderCheck, PlusCircle, Edit3, Lock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function MyReportsPage() {
  const { user, token } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Edit State
  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editSecrets, setEditSecrets] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/items/my-reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setReports(data.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchReports();
  }, [token]);

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditDesc(item.public_description);
    setEditLocation(item.campus_location);
    setEditSecrets(item.identifying_details || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/items/${editingItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          public_description: editDesc.trim(),
          campus_location: editLocation.trim(),
          identifying_details: editingItem.type === 'found' ? editSecrets.trim() : null
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      alert('Report updated successfully!');
      setEditingItem(null);
      fetchReports();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.25rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FolderCheck size={28} /> My Item Reports
          </h1>
          <p style={{ color: 'var(--text-light)', marginTop: '0.25rem' }}>
            Manage the lost and found notifications you have submitted.
          </p>
        </div>

        <Link to="/report" className="btn btn-primary">
          <PlusCircle size={18} /> New Report
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading your reports...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : reports.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>You have not submitted any lost or found reports yet.</p>
          <Link to="/report" className="btn btn-primary">Report a Found or Lost Item</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {reports.map(item => (
            <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                      {item.type === 'lost' ? 'Lost' : 'Found'}
                    </span>
                    <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569' }}>
                      {item.category}
                    </span>
                    <span className="badge badge-open">
                      {item.status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>
                    {item.title}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Location: <strong>{item.campus_location}</strong> • Date: {item.date_incident}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => openEditModal(item)} className="btn btn-outline btn-sm">
                    <Edit3 size={15} /> Edit
                  </button>
                  <Link to={`/items/${item.id}`} className="btn btn-primary btn-sm">
                    View <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', backgroundColor: '#f8fafc', padding: '0.85rem', borderRadius: '8px' }}>
                <strong>Public description:</strong> {item.public_description}
              </div>

              {item.type === 'found' && (
                <div style={{ fontSize: '0.85rem', color: '#166534', backgroundColor: '#f0fdf4', padding: '0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lock size={16} />
                  <span><strong>Private Verification Details:</strong> {item.identifying_details || 'None specified'}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--primary)' }}>
              Edit Report #{editingItem.id}
            </h2>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Item Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Campus Location</label>
                <input
                  type="text"
                  className="form-input"
                  value={editLocation}
                  onChange={e => setEditLocation(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Public Description</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  required
                />
              </div>

              {editingItem.type === 'found' && (
                <div className="form-group">
                  <label className="form-label" style={{ color: '#166534' }}>
                    Confidential Identifying Details
                  </label>
                  <textarea
                    rows="3"
                    className="form-textarea"
                    value={editSecrets}
                    onChange={e => setEditSecrets(e.target.value)}
                  />
                  <span className="form-hint">Private between you and the administrator.</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setEditingItem(null)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
