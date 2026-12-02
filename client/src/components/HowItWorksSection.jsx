import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Lock,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  HelpCircle
} from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'Report Lost or Found',
    description:
      'Students report missing items or items found on campus (e.g., N5B, Library, Touch of Class). Finders record secret identifying marks privately, away from public listings.',
    icon: PlusCircle,
    accent: '#0f2b5c',
    bg: '#e8eef8',
    tag: 'Private Details Protected'
  },
  {
    number: '2',
    title: 'Search & Filter Campus Feed',
    description:
      'Instead of scrolling fragmented WhatsApp chats, owners search by keyword and filter by category, campus location, date, and open/returned status.',
    icon: Search,
    accent: '#0369a1',
    bg: '#e0f2fe',
    tag: 'Centralized Registry'
  },
  {
    number: '3',
    title: 'Submit Private Ownership Claim',
    description:
      'Logged-in students submit confidential proof of ownership (such as an inscription on the back of a keyring). Evidence is visible only to the claimant and administrator.',
    icon: Lock,
    accent: '#b45309',
    bg: '#fef3c7',
    tag: 'Zero Public Leaks'
  },
  {
    number: '4',
    title: 'Admin Review & Confirmed Return',
    description:
      'The Campus Administrator compares the claim against secret clues, approves one verified owner for collection, and marks the item Returned once handed over.',
    icon: ShieldCheck,
    accent: '#15803d',
    bg: '#dcfce7',
    tag: 'Verified Handover'
  }
];

export default function HowItWorksSection({ compact = false }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="card"
      style={{
        marginBottom: '2rem',
        padding: compact ? '1.35rem 1.5rem' : '2rem',
        borderTop: '4px solid var(--accent-gold)',
        backgroundColor: '#ffffff'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: collapsed ? 0 : '1.25rem'
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--secondary)',
              marginBottom: '0.2rem'
            }}
          >
            <HelpCircle size={14} /> Step-by-Step Guide
          </div>
          <h2 id="how-it-works-heading" style={{ fontSize: compact ? '1.35rem' : '1.65rem', color: 'var(--primary)' }}>
            How the UCU Lost &amp; Found System Works
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {compact && (
            <Link to="/how-it-works" className="btn btn-outline btn-sm">
              Interactive Walkthrough <ArrowRight size={14} />
            </Link>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="btn btn-outline btn-sm"
              aria-expanded={!collapsed}
              aria-controls="how-it-works-steps"
            >
              {collapsed ? (
                <>
                  Show Steps <ChevronDown size={15} />
                </>
              ) : (
                <>
                  Hide <ChevronUp size={15} />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div
          id="how-it-works-steps"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem'
          }}
        >
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1.1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: step.bg,
                      color: step.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      backgroundColor: step.bg,
                      color: step.accent
                    }}
                  >
                    Step {step.number}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.02rem', color: 'var(--primary)', marginTop: '0.15rem' }}>
                  {step.title}
                </h3>

                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55, flex: 1 }}>
                  {step.description}
                </p>

                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: step.accent, paddingTop: '0.35rem', borderTop: '1px dashed var(--border)' }}>
                  ✓ {step.tag}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
