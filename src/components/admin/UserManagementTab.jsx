import React, { useState } from 'react';
import UserCreationModal from './UserCreationModal';
import UserRemovalModal from './UserRemovalModal';
import UserManageModal from './UserManageModal';

const ENTITY_TYPES = [
  { id: 'admins', label: 'System Admin', icon: 'admin_panel_settings' },
  { id: 'experts', label: 'STREAM Expert', icon: 'school' },
  { id: 'labs', label: 'STREAM Hub', icon: 'science' },
  { id: 'ilabs', label: 'iLab Corner', icon: 'computer' },
  { id: 'creative_corners', label: 'Creative Corner', icon: 'palette' }
];

/* ─── Design tokens ──────────────────────────────────────────── */
const glass = {
  background: 'rgba(255,255,255,0.65)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: 20,
};

const primaryGradient = {
  background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
  color: '#ffffff',
  border: 'none',
  boxShadow: '0 4px 18px rgba(99,102,241,0.38)',
};

const dangerGradient = {
  background: 'linear-gradient(135deg,#ef4444,#f97316)',
  color: '#ffffff',
  border: 'none',
  boxShadow: '0 4px 18px rgba(239,68,68,0.38)',
};

const glassButton = {
  background: 'rgba(255,255,255,0.55)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.78)',
  color: '#1e1b4b',
};

export default function UserManagementTab() {
  const [subTab, setSubTab] = useState('ADD'); // 'ADD', 'MANAGE', 'REMOVE'
  const [activeModal, setActiveModal] = useState(null); // 'labs', 'experts', etc.

  const user = JSON.parse(localStorage.getItem('stream_user') || '{}');
  const isMainAdmin = user.email === 'admin@stream.edu' || user.isMainAdmin;

  const visibleEntities = ENTITY_TYPES.filter(entity =>
    entity.id === 'admins' ? isMainAdmin : true
  );

  const isAdd = subTab === 'ADD';

  return (
    <div className="space-y-8 w-full animate-fade-in-up">

      {/* ── Header row ─────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          paddingBottom: 20,
          borderBottom: '1px solid rgba(99,102,241,0.15)',
        }}
      >
        <div>
          {/* Section title with left-border accent */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                display: 'inline-block',
                width: 5,
                height: 32,
                borderRadius: 4,
                background: 'linear-gradient(180deg,#2563eb,#1d4ed8)',
                flexShrink: 0,
              }}
            />
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 30,
                color: '#1e1b4b',
                letterSpacing: 2,
                margin: 0,
              }}
            >
              User Management
            </h2>
          </div>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 4, marginLeft: 17 }}>
            Register new entities or manage existing accounts.
          </p>
        </div>

        {/* Tab switcher */}
        <div
          style={{
            display: 'flex',
            ...glass,
            padding: 5,
            gap: 4,
          }}
        >
          <button
            onClick={() => setSubTab('ADD')}
            style={{
              padding: '9px 28px',
              borderRadius: 14,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: 1,
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s',
              ...(isAdd ? primaryGradient : glassButton),
            }}
          >
            Add New
          </button>
          <button
            onClick={() => setSubTab('REMOVE')}
            style={{
              padding: '9px 28px',
              borderRadius: 14,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: 1,
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s',
              ...(!isAdd ? dangerGradient : glassButton),
            }}
          >
            Remove
          </button>
        </div>
      </div>

      {/* ── Entity cards grid ──────────────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: 24,
          paddingTop: 8,
        }}
      >
        {visibleEntities.map(entity => (
          <button
            key={entity.id}
            onClick={() => setActiveModal(entity.id)}
            className="group expert-brutalist-hover"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '36px 24px',
              ...glass,
              cursor: 'pointer',
              textAlign: 'center',
              gap: 16,
              transition: 'transform 0.2s, box-shadow 0.2s',
              boxShadow: isAdd
                ? '0 4px 24px rgba(99,102,241,0.10)'
                : '0 4px 24px rgba(239,68,68,0.10)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = isAdd
                ? '0 12px 32px rgba(99,102,241,0.22)'
                : '0 12px 32px rgba(239,68,68,0.22)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = isAdd
                ? '0 4px 24px rgba(99,102,241,0.10)'
                : '0 4px 24px rgba(239,68,68,0.10)';
            }}
          >
            {/* Icon circle */}
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isAdd
                  ? 'rgba(99,102,241,0.12)'
                  : 'rgba(239,68,68,0.10)',
                transition: 'transform 0.2s',
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 36,
                  color: isAdd ? '#1e1b4b' : '#ef4444',
                }}
              >
                {entity.icon}
              </span>
            </div>

            {/* Label */}
            <span
              style={{
                fontWeight: 900,
                fontSize: 15,
                textTransform: 'uppercase',
                letterSpacing: 1,
                color: isAdd ? '#4338ca' : '#dc2626',
              }}
            >
              {entity.label}
            </span>
          </button>
        ))}
      </div>

      {/* ── Modals ────────────────────────────────────────────── */}
      {activeModal && subTab === 'ADD' && (
        <UserCreationModal
          type={activeModal}
          entityName={ENTITY_TYPES.find(e => e.id === activeModal)?.label}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal && subTab === 'REMOVE' && (
        <UserRemovalModal
          type={activeModal}
          entityName={ENTITY_TYPES.find(e => e.id === activeModal)?.label}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
