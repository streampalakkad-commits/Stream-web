import React, { useState, useEffect, useMemo } from 'react';
import api from '../../lib/api';

/* ─── Design tokens ──────────────────────────────────────────── */
const glass = {
  background: 'rgba(255,255,255,0.65)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: 20,
};

const glassInput = {
  background: 'rgba(255,255,255,0.60)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: 12,
  color: '#1e293b',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
};

const primaryGradientBtn = {
  background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
  color: '#ffffff',
  border: 'none',
  borderRadius: 12,
  boxShadow: '0 4px 18px rgba(99,102,241,0.38)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '10px 20px',
  fontSize: 13,
  fontWeight: 700,
  transition: 'opacity 0.2s, transform 0.2s',
};

export default function BroadcastLogsTab() {
  const [messages, setMessages] = useState([]);
  const [allBrcs, setAllBrcs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTarget, setFilterTarget] = useState('ALL_TARGETS');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [msgRes, brcRes] = await Promise.all([
        api.get('/admin/messages'),
        api.get('/brcs').catch(() => ({ data: [] }))
      ]);
      if (msgRes.data) {
        const sentMessages = msgRes.data.filter(msg => {
          const toArray = Array.isArray(msg.to) ? msg.to : (msg.to ? [msg.to] : []);
          return !toArray.includes('ADMIN');
        });
        setMessages(sentMessages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      }
      if (brcRes.data) {
        setAllBrcs(brcRes.data);
      }
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (targetCode) => {
    let cleanCode = targetCode;
    if (targetCode.startsWith('BRC:')) {
      cleanCode = targetCode.split(':')[1];
    }
    const brc = allBrcs.find(b => b.code === cleanCode);
    return brc ? brc.location + '/' + brc.name : targetCode;
  };

  const uniqueTargets = useMemo(() => {
    const targets = new Set();
    messages.forEach(msg => {
      if (Array.isArray(msg.to)) {
        msg.to.forEach(t => targets.add(t));
      }
    });
    return Array.from(targets).sort();
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter(msg => {
      if (filterTarget !== 'ALL_TARGETS') {
        if (!msg.to || !Array.isArray(msg.to)) return false;

        const targetQuery = filterTarget.toLowerCase();
        const matchesTarget = msg.to.some(t => t.toLowerCase().includes(targetQuery));
        if (!matchesTarget) return false;
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesContent = msg.content?.toLowerCase().includes(query);
        const matchesSender = msg.from?.toLowerCase().includes(query);
        if (!matchesContent && !matchesSender) return false;
      }

      return true;
    });
  }, [messages, filterTarget, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in" style={{ padding: '4px 0' }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          {/* Section title with left-border accent */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                display: 'inline-block',
                width: 5,
                height: 34,
                borderRadius: 4,
                background: 'linear-gradient(180deg,#2563eb,#1d4ed8)',
                flexShrink: 0,
              }}
            />
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 32,
                color: '#1e1b4b',
                letterSpacing: 2,
                margin: 0,
              }}
            >
              Broadcast Logs
            </h2>
          </div>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 4, marginLeft: 17 }}>
            View and filter historical notification broadcasts.
          </p>
        </div>

        <button
          onClick={fetchData}
          style={primaryGradientBtn}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>refresh</span>
          Refresh Logs
        </button>
      </div>

      {/* ── Filters card ──────────────────────────────────────── */}
      <div
        style={{
          ...glass,
          padding: '20px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          boxShadow: '0 4px 24px rgba(99,102,241,0.08)',
        }}
      >
        {/* Search input */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <label
            style={{
              display: 'block',
              fontSize: 11,
              fontWeight: 700,
              color: '#475569',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              marginBottom: 8,
            }}
          >
            Search Content
          </label>
          <div style={{ position: 'relative' }}>
            <span
              className="material-symbols-outlined"
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#1e1b4b',
                fontSize: 20,
                pointerEvents: 'none',
              }}
            >
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search messages or senders..."
              style={{
                ...glassInput,
                width: '100%',
                paddingLeft: 42,
                paddingRight: 16,
                paddingTop: 12,
                paddingBottom: 12,
                fontSize: 14,
                fontWeight: 500,
                boxSizing: 'border-box',
              }}
              onFocus={e => {
                e.currentTarget.style.borderColor = 'rgba(99,102,241,0.55)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)';
              }}
              onBlur={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.78)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Target audience input */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <label
            style={{
              display: 'block',
              fontSize: 11,
              fontWeight: 700,
              color: '#475569',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              marginBottom: 8,
            }}
          >
            Target Audience
          </label>
          <div style={{ position: 'relative' }}>
            <span
              className="material-symbols-outlined"
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#1e1b4b',
                fontSize: 20,
                pointerEvents: 'none',
              }}
            >
              my_location
            </span>
            <input
              list="target-options"
              value={filterTarget === 'ALL_TARGETS' ? '' : filterTarget}
              onChange={e => {
                const val = e.target.value;
                if (val === '') setFilterTarget('ALL_TARGETS');
                else setFilterTarget(val);
              }}
              placeholder="All Broadcasts"
              style={{
                ...glassInput,
                width: '100%',
                paddingLeft: 42,
                paddingRight: 16,
                paddingTop: 12,
                paddingBottom: 12,
                fontSize: 14,
                fontWeight: 500,
                boxSizing: 'border-box',
              }}
              onFocus={e => {
                e.currentTarget.style.borderColor = 'rgba(99,102,241,0.55)';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)';
              }}
              onBlur={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.78)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <datalist id="target-options">
              {uniqueTargets.map(t => (
                <option key={t} value={t}>{getDisplayName(t)}</option>
              ))}
            </datalist>
          </div>
        </div>
      </div>

      {/* ── Table card ─────────────────────────────────────────── */}
      <div
        style={{
          ...glass,
          overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(99,102,241,0.08)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 600,
        }}
      >
        <div style={{ overflowX: 'auto', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse', textAlign: 'left' }}>

            {/* thead */}
            <thead>
              <tr
                style={{
                  background: 'rgba(99,102,241,0.08)',
                  borderBottom: '1px solid rgba(255,255,255,0.60)',
                }}
              >
                {['Date / Time', 'Sender', 'Message Content', 'Target'].map(col => (
                  <th
                    key={col}
                    style={{
                      padding: '14px 24px',
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#475569',
                      textTransform: 'uppercase',
                      letterSpacing: 1.2,
                      whiteSpace: 'nowrap',
                      background: 'transparent',
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>

            {/* tbody */}
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    style={{ padding: '48px 24px', textAlign: 'center', color: '#475569' }}
                  >
                    <span
                      className="material-symbols-outlined animate-spin"
                      style={{ fontSize: 40, marginBottom: 8, display: 'block', color: '#1e1b4b' }}
                    >
                      progress_activity
                    </span>
                    <p style={{ margin: 0 }}>Loading messages...</p>
                  </td>
                </tr>
              ) : filteredMessages.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    style={{ padding: '48px 24px', textAlign: 'center', color: '#475569' }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 40, marginBottom: 8, display: 'block', opacity: 0.45, color: '#1e1b4b' }}
                    >
                      campaign
                    </span>
                    <p style={{ margin: 0 }}>No broadcast logs found matching the criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredMessages.map((msg, idx) => (
                  <tr
                    key={msg.id}
                    style={{
                      background: idx % 2 === 0
                        ? 'rgba(255,255,255,0.40)'
                        : 'rgba(255,255,255,0.15)',
                      borderBottom: '1px solid rgba(255,255,255,0.60)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.06)'; }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = idx % 2 === 0
                        ? 'rgba(255,255,255,0.40)'
                        : 'rgba(255,255,255,0.15)';
                    }}
                  >
                    {/* Date */}
                    <td
                      style={{
                        padding: '14px 24px',
                        whiteSpace: 'nowrap',
                        color: '#475569',
                        fontWeight: 500,
                      }}
                    >
                      {new Date(msg.createdAt).toLocaleString()}
                    </td>

                    {/* Sender */}
                    <td
                      style={{
                        padding: '14px 24px',
                        whiteSpace: 'nowrap',
                        fontWeight: 700,
                        color: '#1e293b',
                      }}
                    >
                      {msg.from}
                    </td>

                    {/* Content */}
                    <td style={{ padding: '14px 24px' }}>
                      <p
                        style={{
                          margin: 0,
                          color: '#1e293b',
                          fontWeight: 500,
                          maxWidth: 480,
                        }}
                      >
                        {msg.content}
                      </p>
                    </td>

                    {/* Targets */}
                    <td style={{ padding: '14px 24px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(Array.isArray(msg.to) ? msg.to : []).map((t, tIdx) => (
                          <span
                            key={tIdx}
                            style={{
                              padding: '3px 10px',
                              background: 'rgba(99,102,241,0.12)',
                              color: '#4338ca',
                              fontSize: 10,
                              fontWeight: 700,
                              borderRadius: 6,
                              textTransform: 'uppercase',
                              letterSpacing: 0.8,
                              whiteSpace: 'nowrap',
                              border: '1px solid rgba(99,102,241,0.22)',
                            }}
                          >
                            {getDisplayName(t)}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
