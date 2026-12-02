import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FilterBar from '../components/FilterBar';
import ItemCard from '../components/ItemCard';
import ClaimModal from '../components/ClaimModal';
import HowItWorksSection from '../components/HowItWorksSection';
import { Sparkles, Shield, AlertTriangle, CheckCircle, Search, RefreshCw, PlusCircle, UserPlus } from 'lucide-react';

export default function HomePage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimingItem, setClaimingItem] = useState(null);

  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: '',
    location: '',
    status: ''
  });

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.category) params.append('category', filters.category);
      if (filters.location) params.append('location', filters.location);
      if (filters.status) params.append('status', filters.status);

      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/items?${params.toString()}`, { headers });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to load campus items.');
      }
      setItems(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filters, token]);

  const handleClaimClick = (item) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setClaimingItem(item);
  };

  const handleClaimSuccess = () => {
    fetchItems();
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      type: '',
      category: '',
      location: '',
      status: ''
    });
  };

  // Quick stats calculations
  const totalFound = items.filter(i => i.type === 'found').length;
  const totalLost = items.filter(i => i.type === 'lost').length;
  const totalReturned = items.filter(i => i.status === 'returned').length;

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0f2b5c 0%, #1e3a8a 60%, #8b1528 100%)',
        color: '#ffffff',
        padding: '2.5rem 0 3rem',
        marginBottom: '2rem',
        borderRadius: '0 0 24px 24px',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div className="container">
          <div style={{ maxWidth: '820px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(217, 119, 6, 0.25)', border: '1px solid #d97706', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700, color: '#fef08a', marginBottom: '1rem' }}>
              <Sparkles size={14} /> CSC1202 Advent 2026 Project Examination
            </div>
            
            <h1 style={{ color: '#ffffff', fontSize: '2.4rem', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
              Uganda Christian University Campus Lost &amp; Found Portal
            </h1>
            
            <p style={{ fontSize: '1.05rem', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '1.35rem' }}>
              A centralized, confidential campus verification platform solving fragmented WhatsApp notifications. 
              Search listings across Hamu Mukasa Library, N5B, Touch of Class, and hostels, and submit private proof of ownership to claim your belongings safely.
            </p>

            {/* Primary Mobile & Desktop Quick Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <Link
                to="/report?type=found"
                className="btn"
                style={{ backgroundColor: '#ffffff', color: 'var(--primary)', fontWeight: 700 }}
              >
                <PlusCircle size={18} /> I Picked / Found an Item
              </Link>
              <Link
                to="/report?type=lost"
                className="btn"
                style={{ backgroundColor: 'var(--accent-gold)', color: '#ffffff', fontWeight: 700 }}
              >
                <AlertTriangle size={18} /> I Lost an Item
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="btn"
                  style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.45)', fontWeight: 700 }}
                >
                  <UserPlus size={18} /> Register Account
                </Link>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fef08a' }}>{items.length}</div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Catalogued</div>
              </div>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#93c5fd' }}>{totalFound}</div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Found In Campus</div>
              </div>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fca5a5' }}>{totalLost}</div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lost Notices</div>
              </div>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#86efac' }}>{totalReturned}</div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Safely Returned</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Browse Container */}
      <div className="container">
        
        {/* How It Works Section */}
        <HowItWorksSection compact />

        {/* Filter Controls */}
        <FilterBar 
          filters={filters} 
          onChange={setFilters} 
          onReset={resetFilters} 
        />

        {/* Status Messages */}
        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertTriangle size={18} />
            <div>
              <strong>Failed to fetch items:</strong> {error}
              <button onClick={fetchItems} className="btn btn-sm btn-outline" style={{ marginLeft: '1rem' }}>
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <div style={{ marginTop: '1rem', color: 'var(--text-light)', fontWeight: 600 }}>
              Querying campus database records...
            </div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <Search size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>No Matching Items Found</h3>
            <p style={{ color: 'var(--text-light)', maxWidth: '460px', margin: '0 auto 1.5rem' }}>
              No campus reports match your selected criteria. Try adjusting your keyword search, removing filters, or submit a new report.
            </p>
            <button onClick={resetFilters} className="btn btn-primary">
              Clear All Filters
            </button>
          </div>
        ) : (
          /* Cards Grid */
          <div className="grid-cards">
            {items.map(item => (
              <ItemCard 
                key={item.id} 
                item={item} 
                onClaimClick={handleClaimClick} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Claim Modal Dialog */}
      {claimingItem && (
        <ClaimModal
          item={claimingItem}
          onClose={() => setClaimingItem(null)}
          onSuccess={handleClaimSuccess}
        />
      )}
    </div>
  );
}
