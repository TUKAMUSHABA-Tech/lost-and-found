import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HowItWorksSection from '../components/HowItWorksSection';
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Camera,
  ShieldCheck,
  Lock,
  CheckCircle2,
  UserCheck,
  Sparkles
} from 'lucide-react';

export default function HowItWorksPage() {
  const { quickLoginAs, user } = useAuth();
  const navigate = useNavigate();
  const [switchingEmail, setSwitchingEmail] = useState('');

  const handleTryStep = async (email, targetPath) => {
    setSwitchingEmail(email);
    try {
      await quickLoginAs(email);
      navigate(targetPath);
    } catch (e) {
      alert('Failed to switch demo account: ' + e.message);
    } finally {
      setSwitchingEmail('');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '1040px', padding: '2rem 1.25rem' }}>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--primary)',
          textDecoration: 'none',
          fontWeight: 600,
          marginBottom: '1.25rem'
        }}
      >
        <ArrowLeft size={18} /> Back to Campus Listings
      </Link>

      {/* Page Intro */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #0f2b5c 0%, #1e3a8a 100%)',
          color: '#ffffff',
          marginBottom: '2rem',
          padding: '2rem'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'rgba(217, 119, 6, 0.25)',
            border: '1px solid #d97706',
            padding: '0.3rem 0.75rem',
            borderRadius: '9999px',
            fontSize: '0.78rem',
            fontWeight: 700,
            color: '#fef08a',
            marginBottom: '0.85rem'
          }}
        >
          <Sparkles size={14} /> System Guide &amp; Case Study Walkthrough
        </div>
        <h1 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '0.75rem' }}>
          How the UCU Campus Lost &amp; Found System Works
        </h1>
        <p style={{ color: '#e2e8f0', fontSize: '1rem', maxWidth: '780px', lineHeight: 1.65 }}>
          Designed around the UCU Campus scenario of Okello and Namusoke, this platform replaces
          disconnected WhatsApp group messages with a single verified workflow while keeping private
          identifying evidence hidden from the public.
        </p>
      </div>

      {/* 4-Step Overview */}
      <HowItWorksSection compact={false} />

      {/* Interactive Case Study Walkthrough */}
      <section className="card" style={{ marginBottom: '2rem', padding: '2rem' }} aria-labelledby="case-study-heading">
        <h2 id="case-study-heading" style={{ fontSize: '1.45rem', color: 'var(--primary)', marginBottom: '0.4rem' }}>
          Try the Okello &amp; Namusoke Case Study Live
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', marginBottom: '1.5rem' }}>
          Click any persona step below to automatically sign in with that fictional account and jump directly to their part of the workflow
          {user ? ` (Currently signed in as ${user.name})` : ''}.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          {/* Finder */}
          <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#0369a1', fontWeight: 700 }}>
              <Camera size={20} /> 1. Namusoke Grace (Finder)
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flex: 1 }}>
              Finds the keys beneath a chair in <strong>N5B</strong>. She logs a public description &amp; photo, and stores the keyring's secret inscription in the private identifying details field.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={switchingEmail === 'namusoke@ucu.ac.ug'}
              onClick={() => handleTryStep('namusoke@ucu.ac.ug', '/my-reports')}
            >
              {switchingEmail === 'namusoke@ucu.ac.ug' ? 'Switching...' : 'Act as Namusoke (View Her Report)'} <ArrowRight size={14} />
            </button>
          </div>

          {/* Owner */}
          <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)', fontWeight: 700 }}>
              <KeyRound size={20} /> 2. Okello Kenneth (Owner)
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flex: 1 }}>
              Searches for keys in <strong>N5B</strong>, opens the listing (where secret markings are hidden), and submits a confidential claim describing the inscription on the back of the keyring.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={switchingEmail === 'okello@ucu.ac.ug'}
              onClick={() => handleTryStep('okello@ucu.ac.ug', '/items/1')}
            >
              {switchingEmail === 'okello@ucu.ac.ug' ? 'Switching...' : 'Act as Okello (Inspect & Claim Keys)'} <ArrowRight size={14} />
            </button>
          </div>

          {/* Admin */}
          <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#b91c1c', fontWeight: 700 }}>
              <ShieldCheck size={20} /> 3. Campus Administrator
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', flex: 1 }}>
              Compares Okello&apos;s private claim evidence side-by-side with Namusoke&apos;s secret clues, approves one claim for collection, and confirms handover once collected.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={switchingEmail === 'admin@ucu.ac.ug'}
              onClick={() => handleTryStep('admin@ucu.ac.ug', '/admin')}
            >
              {switchingEmail === 'admin@ucu.ac.ug' ? 'Switching...' : 'Act as Admin (Open Admin Portal)'} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Role & Privacy Enforcement Summary */}
      <section className="card" style={{ padding: '2rem' }} aria-labelledby="privacy-rules-heading">
        <h2 id="privacy-rules-heading" style={{ fontSize: '1.35rem', color: 'var(--primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Lock size={22} color="var(--primary)" /> Privacy &amp; Access Rules Enforced by the System
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>User Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>What They Can Do</th>
                <th style={{ padding: '0.75rem 1rem' }}>Protected / Restricted Data</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Visitor / Logged-Out</td>
                <td style={{ padding: '0.75rem 1rem' }}>Browse, search, and filter public lost &amp; found listings and status.</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>Cannot view secret identifying details, private contact info, or submit claims.</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Student (Reporter / Claimant)</td>
                <td style={{ padding: '0.75rem 1rem' }}>Create &amp; edit their own reports, submit private ownership claims on others&apos; found items, track claim decisions.</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>Cannot edit peers&apos; reports, view others&apos; claims, or claim an item they reported as found.</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b91c1c' }}>Campus Administrator</td>
                <td style={{ padding: '0.75rem 1rem' }}>View confidential identifying marks alongside all claims, approve/reject claims, and confirm final return.</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>System blocks approving more than one claim per item or accepting claims after return.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
