import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';

const CATEGORIES = [
  'All Categories',
  'Keys',
  'Electronics',
  'ID & Documents',
  'Bags & Wallets',
  'Books & Stationery',
  'Clothing & Accessories',
  'Other'
];

const LOCATIONS = [
  'All Campus Locations',
  'N5B Lecture Hall',
  'Touch of Class Restaurant',
  'Hamu Mukasa Library',
  'Premium Hostel',
  'Main Campus Hall',
  'Tech Lab'
];

export default function FilterBar({ filters, onChange, onReset }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
      {/* Search Input Row */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 280px', position: 'relative' }}>
          <label htmlFor="search-input" className="sr-only" style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 }}>
            Search items by keyword
          </label>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
          <input
            id="search-input"
            type="search"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search by title, description or location (e.g. keys, blue keyring, N5B)..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>

        {/* Type Filter Buttons */}
        <div style={{ display: 'flex', gap: '0.35rem', backgroundColor: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
          <button
            type="button"
            className={`btn btn-sm ${!filters.type ? 'btn-primary' : 'btn-outline'}`}
            style={{ border: 'none', borderRadius: '6px' }}
            onClick={() => handleChange('type', '')}
          >
            All Reports
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filters.type === 'found' ? 'btn-primary' : 'btn-outline'}`}
            style={{ border: 'none', borderRadius: '6px' }}
            onClick={() => handleChange('type', 'found')}
          >
            🔍 Found
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filters.type === 'lost' ? 'btn-primary' : 'btn-outline'}`}
            style={{ border: 'none', borderRadius: '6px' }}
            onClick={() => handleChange('type', 'lost')}
          >
            ⚠️ Lost
          </button>
        </div>
      </div>

      {/* Dropdown Filters Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <label htmlFor="category-select" className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.2rem' }}>
            Category
          </label>
          <select
            id="category-select"
            className="form-select"
            value={filters.category || ''}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat === 'All Categories' ? '' : cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="location-select" className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.2rem' }}>
            Campus Location
          </label>
          <select
            id="location-select"
            className="form-select"
            value={filters.location || ''}
            onChange={(e) => handleChange('location', e.target.value)}
          >
            {LOCATIONS.map(loc => (
              <option key={loc} value={loc === 'All Campus Locations' ? '' : loc}>{loc}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status-select" className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.2rem' }}>
            Status
          </label>
          <select
            id="status-select"
            className="form-select"
            value={filters.status || ''}
            onChange={(e) => handleChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="open">Open / Active</option>
            <option value="claimed_pending_review">Claim Under Review</option>
            <option value="approved_for_collection">Approved for Collection</option>
            <option value="returned">Returned / Closed</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', height: '100%' }}>
          <button
            type="button"
            onClick={onReset}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <RotateCcw size={15} /> Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
}
