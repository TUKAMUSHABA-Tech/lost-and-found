import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  PlusCircle, 
  FolderCheck, 
  ShieldCheck, 
  User, 
  LogOut, 
  LogIn, 
  Menu, 
  X,
  FileQuestion,
  Sparkles,
  HelpCircle
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, quickLoginAs, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleQuickSwitch = async (email) => {
    try {
      await quickLoginAs(email);
      setDemoDropdownOpen(false);
      setMobileMenuOpen(false);
      navigate('/');
    } catch (e) {
      alert('Error switching account: ' + e.message);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header style={{ backgroundColor: 'var(--primary)', color: 'white', borderBottom: '3px solid var(--accent-gold)' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}>
        
        {/* Brand / Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: 'white', minWidth: 0, flexShrink: 1 }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            fontWeight: '800',
            fontSize: '1.1rem',
            border: '2px solid var(--accent-gold)',
            flexShrink: 0
          }}>
            UCU
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: '800', fontSize: '1.05rem', letterSpacing: '-0.02em', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              UCU Lost &amp; Found
            </div>
            <div className="brand-subtitle" style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: '500' }}>
              Uganda Christian University
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main Navigation" style={{ display: 'none', gap: '1.5rem', alignItems: 'center' }} className="desktop-nav">
          <Link 
            to="/" 
            style={{ 
              color: isActive('/') ? '#ffffff' : '#cbd5e1', 
              textDecoration: 'none', 
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              borderBottom: isActive('/') ? '2px solid var(--accent-gold)' : '2px solid transparent',
              paddingBottom: '0.2rem'
            }}
          >
            <Search size={18} /> Browse
          </Link>

          <Link 
            to="/how-it-works" 
            style={{ 
              color: isActive('/how-it-works') ? '#ffffff' : '#cbd5e1', 
              textDecoration: 'none', 
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              borderBottom: isActive('/how-it-works') ? '2px solid var(--accent-gold)' : '2px solid transparent',
              paddingBottom: '0.2rem'
            }}
          >
            <HelpCircle size={18} /> How It Works
          </Link>

          <Link 
            to="/report" 
            style={{ 
              color: isActive('/report') ? '#ffffff' : '#cbd5e1', 
              textDecoration: 'none', 
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              borderBottom: isActive('/report') ? '2px solid var(--accent-gold)' : '2px solid transparent',
              paddingBottom: '0.2rem'
            }}
          >
            <PlusCircle size={18} /> Report Item
          </Link>

          {user && (
            <>
              <Link 
                to="/my-reports" 
                style={{ 
                  color: isActive('/my-reports') ? '#ffffff' : '#cbd5e1', 
                  textDecoration: 'none', 
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderBottom: isActive('/my-reports') ? '2px solid var(--accent-gold)' : '2px solid transparent',
                  paddingBottom: '0.2rem'
                }}
              >
                <FolderCheck size={18} /> My Reports
              </Link>
              <Link 
                to="/my-claims" 
                style={{ 
                  color: isActive('/my-claims') ? '#ffffff' : '#cbd5e1', 
                  textDecoration: 'none', 
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderBottom: isActive('/my-claims') ? '2px solid var(--accent-gold)' : '2px solid transparent',
                  paddingBottom: '0.2rem'
                }}
              >
                <FileQuestion size={18} /> My Claims
              </Link>
            </>
          )}

          {isAdmin && (
            <Link 
              to="/admin" 
              style={{ 
                color: '#fef08a', 
                backgroundColor: 'rgba(217, 119, 6, 0.25)',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                border: '1px solid #d97706',
                textDecoration: 'none', 
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <ShieldCheck size={18} /> Claim Review &amp; Return
            </Link>
          )}
        </nav>

        {/* User Actions & Quick Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
          
          {/* Quick Demo Switcher Pill */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
              className="btn btn-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                fontSize: '0.78rem',
                padding: '0.35rem 0.6rem'
              }}
              aria-haspopup="true"
              aria-expanded={demoDropdownOpen}
              title="Fast switch between Case Study fictional personas"
            >
              <Sparkles size={13} color="#fde047" /> 
              <span className="demo-btn-label">Demo: </span>
              <span>{user ? user.name.split(' ')[0] : 'Guest'}</span>
            </button>

            {demoDropdownOpen && (
              <div 
                style={{
                  position: 'absolute',
                  right: '-10px',
                  top: '110%',
                  width: '240px',
                  maxWidth: 'calc(100vw - 20px)',
                  backgroundColor: '#ffffff',
                  color: 'var(--text-main)',
                  borderRadius: '10px',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.5rem',
                  zIndex: 2000,
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', borderBottom: '1px solid var(--border)' }}>
                  QUICK SWITCH (EXAM CASE SCENARIO)
                </div>
                
                <button
                  onClick={() => handleQuickSwitch('okello@ucu.ac.ug')}
                  style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.6rem', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '6px', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>🔑 Okello Kenneth</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Student • Lost Keys in N5B</span>
                </button>

                <button
                  onClick={() => handleQuickSwitch('namusoke@ucu.ac.ug')}
                  style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.6rem', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '6px', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>📸 Namusoke Grace</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Student • Found Keys in N5B</span>
                </button>

                <button
                  onClick={() => handleQuickSwitch('admin@ucu.ac.ug')}
                  style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.6rem', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '6px', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#b91c1c' }}>🛡️ Campus Administrator</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Reviews Claims & Confirms Return</span>
                </button>
              </div>
            )}
          </div>

          {/* User Auth Buttons */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <button
                onClick={logout}
                className="btn btn-sm btn-outline"
                style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', padding: '0.35rem 0.55rem' }}
                title="Log out from system"
              >
                <LogOut size={14} /> <span className="logout-label">Logout</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              <Link to="/login" className="btn btn-sm" style={{ backgroundColor: 'white', color: 'var(--primary)', fontSize: '0.78rem', padding: '0.35rem 0.55rem' }}>
                <LogIn size={14} /> Login
              </Link>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '0.3rem'
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav 
          aria-label="Mobile Navigation"
          style={{
            backgroundColor: 'var(--primary-hover)',
            padding: '1rem 1.25rem',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}
        >
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 0', fontWeight: 600 }}
          >
            🔍 Browse Lost &amp; Found
          </Link>
          <Link 
            to="/how-it-works" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 0', fontWeight: 600 }}
          >
            💡 How It Works
          </Link>
          <Link 
            to="/report?type=found" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'white', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 600 }}
          >
            🔍 I Picked / Found an Item
          </Link>
          <Link 
            to="/report?type=lost" 
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'white', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 600 }}
          >
            ⚠️ I Lost an Item
          </Link>
          {!user && (
            <>
              <Link 
                to="/register" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ color: '#fef08a', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 700, borderTop: '1px solid rgba(255,255,255,0.12)', marginTop: '0.25rem' }}
              >
                📝 Register Student Account
              </Link>
              <Link 
                to="/login" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ color: 'white', textDecoration: 'none', padding: '0.6rem 0', fontWeight: 600 }}
              >
                🔑 Sign In
              </Link>
            </>
          )}
          {user && (
            <>
              <Link 
                to="/my-reports" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 0', fontWeight: 600 }}
              >
                📁 My Submitted Reports
              </Link>
              <Link 
                to="/my-claims" 
                onClick={() => setMobileMenuOpen(false)}
                style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 0', fontWeight: 600 }}
              >
                ❓ My Ownership Claims
              </Link>
            </>
          )}
          {isAdmin && (
            <Link 
              to="/admin" 
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: '#fef08a', textDecoration: 'none', padding: '0.5rem 0', fontWeight: 700 }}
            >
              🛡️ Claim Review &amp; Return
            </Link>
          )}
        </nav>
      )}

      {/* Media query styling for responsive nav */}
      <style>{`
        @media (min-width: 820px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 480px) {
          .brand-subtitle { display: none !important; }
          .demo-btn-label { display: none !important; }
          .logout-label { display: none !important; }
        }
      `}</style>
    </header>
  );
}
