import React from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';

// Pages
import HomePage from './pages/HomePage';
import ItemDetailPage from './pages/ItemDetailPage';
import ReportPage from './pages/ReportPage';
import MyReportsPage from './pages/MyReportsPage';
import MyClaimsPage from './pages/MyClaimsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HowItWorksPage from './pages/HowItWorksPage';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Skip to Main Content for Accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />

          <main id="main-content" className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/items/:id" element={<ItemDetailPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/my-reports" element={<MyReportsPage />} />
              <Route path="/my-claims" element={<MyClaimsPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/claim-review" element={<AdminDashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route 
                path="*" 
                element={
                  <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--primary)' }}>404 - Page Not Found</h2>
                    <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>The page or report you are looking for does not exist on the UCU Lost and Found Portal.</p>
                    <Link to="/" className="btn btn-primary">Return to Homepage</Link>
                  </div>
                } 
              />
            </Routes>
          </main>

          <Footer />
          <MobileBottomNav />
        </div>
      </Router>
    </AuthProvider>
  );
}
