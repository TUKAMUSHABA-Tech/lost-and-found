import React from 'react';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#091a38', color: '#94a3b8', borderTop: '1px solid #1e293b', padding: '2rem 0', marginTop: 'auto', fontSize: '0.875rem' }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#f8fafc' }}>
          <span>Uganda Christian University</span>
          <span>•</span>
          <span>A Centre of Excellence in the Heart of Africa</span>
        </div>
        <p style={{ maxWidth: '650px', margin: 0 }}>
          Faculty of Engineering, Design and Technology • Department of Computing and Technology<br />
          CSC1202 Web and Mobile Applications Development Project Examination (Advent 2026 Semester)
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.8rem', color: '#64748b' }}>
          <span>Privacy Guaranteed: Identifying Secrets &amp; Claims Kept Confidential</span>
          <span>•</span>
          <span>WCAG 2.1 AA Accessible Keyboard Navigation</span>
        </div>
      </div>
    </footer>
  );
}
