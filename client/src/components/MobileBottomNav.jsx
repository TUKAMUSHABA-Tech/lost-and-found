import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  PlusCircle,
  UserPlus,
  FolderCheck,
  FileQuestion,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';

export default function MobileBottomNav() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Quick Navigation">
      <Link to="/" className={`mobile-bottom-link ${isActive('/') ? 'active' : ''}`}>
        <Search size={20} />
        <span>Browse</span>
      </Link>

      <Link to="/report" className={`mobile-bottom-link ${isActive('/report') ? 'active' : ''}`}>
        <PlusCircle size={20} />
        <span>Report</span>
      </Link>

      {user ? (
        <Link to="/my-reports" className={`mobile-bottom-link ${isActive('/my-reports') ? 'active' : ''}`}>
          <FolderCheck size={20} />
          <span>My Items</span>
        </Link>
      ) : (
        <Link to="/how-it-works" className={`mobile-bottom-link ${isActive('/how-it-works') ? 'active' : ''}`}>
          <HelpCircle size={20} />
          <span>Guide</span>
        </Link>
      )}

      {isAdmin ? (
        <Link to="/admin" className={`mobile-bottom-link ${isActive('/admin') ? 'active' : ''}`}>
          <ShieldCheck size={20} />
          <span>Admin</span>
        </Link>
      ) : user ? (
        <Link to="/my-claims" className={`mobile-bottom-link ${isActive('/my-claims') ? 'active' : ''}`}>
          <FileQuestion size={20} />
          <span>Claims</span>
        </Link>
      ) : (
        <Link to="/register" className={`mobile-bottom-link ${isActive('/register') ? 'active' : ''}`}>
          <UserPlus size={20} />
          <span>Register</span>
        </Link>
      )}
    </nav>
  );
}
