import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import EventReportModal from '../expert/EventReportModal';

/* ── Glassmorphism design tokens ── */
const styles = {
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 9999,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '16px 24px',
    background: 'rgba(30,27,75,0.28)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  },
  panel: {
    position: 'relative',
    background: 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(28px)',
    WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: '22px',
    boxShadow: '0 24px 80px rgba(30,27,75,0.22)',
    width: '100%', maxWidth: '900px',
    display: 'flex', flexDirection: 'column',
    minHeight: '500px', maxHeight: '90vh',
    overflow: 'hidden',
  },
  header: {
    padding: '24px 32px',
    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    flexShrink: 0,
  },
  body: {
    padding: '32px',
    flexGrow: 1,
    overflowY: 'auto',
    background: 'rgba(248,248,255,0.55)',
  },
  glassInput: {
    background: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(255,255,255,0.9)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    borderRadius: '12px',
    color: '#1e293b',
    outline: 'none',
    width: '100%',
    padding: '11px 16px 11px 40px',
    fontSize: '0.9rem',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  },
  innerCard: {
    background: 'rgba(255,255,255,0.65)',
    backdropFilter: 'blur(22px)',
    WebkitBackdropFilter: 'blur(22px)',
    border: '1px solid rgba(255,255,255,0.78)',
    borderRadius: '16px',
    padding: '22px',
    boxShadow: '0 4px 16px rgba(99,102,241,0.06)',
  },
  gradientBtn: {
    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 24px',
    fontWeight: 700,
    fontSize: '0.875rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
    transition: 'opacity 0.2s, transform 0.2s',
  },
  listItemBtn: {
    width: '100%', textAlign: 'left',
    padding: '14px 18px',
    borderRadius: '14px',
    border: '1px solid rgba(255,255,255,0.78)',
    background: 'rgba(255,255,255,0.65)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
    boxShadow: '0 2px 8px rgba(99,102,241,0.05)',
  },
};

export default function UserManageModal({ type, entityName, onClose, initialUserId = null }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [brcSearch, setBrcSearch] = useState('');
  
  // Specific data for Experts
  const [allBrcs, setAllBrcs] = useState([]);
  const [expertEvents, setExpertEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [selectedEventForView, setSelectedEventForView] = useState(null);

  useEffect(() => {
    // Fetch users of this type
    api.get(`/admin/users/${type}`)
      .then(res => {
        setUsers(res.data);
        if (initialUserId) {
          const u = res.data.find(x => x.id === initialUserId);
          if (u) setSelectedUser(u);
        }
      })
      .catch(err => setFeedback({ type: 'error', text: 'Failed to load existing users.' }));
      
    if (type === 'experts') {
      api.get('/brcs')
        .then(res => setAllBrcs(res.data))
        .catch(console.error);
    }
  }, [type]);

  // When a specific expert is selected, load their events
  useEffect(() => {
    if (selectedUser && type === 'experts') {
      setEventsLoading(true);
      api.get(`/events?expertId=${selectedUser.id}`)
        .then(res => setExpertEvents(res.data || []))
        .catch(console.error)
        .finally(() => setEventsLoading(false));
    }
  }, [selectedUser, type]);

  const filteredUsers = search.trim()
    ? users.filter(u => (u.name || u.email || '').toLowerCase().includes(search.toLowerCase()))
    : users;

  const assignedCodes = selectedUser?.assignedBrcs || [];
  const assignedBrcsList = allBrcs.filter(b => assignedCodes.includes(b.code));
  
  const searchLower = brcSearch.trim().toLowerCase();
  const searchResults = searchLower 
    ? allBrcs.filter(b => 
        !assignedCodes.includes(b.code) && 
        (b.name.toLowerCase().includes(searchLower) || b.code.toLowerCase().includes(searchLower) || (b.district || '').toLowerCase().includes(searchLower))
      ).slice(0, 8)
    : [];

  const handleUpdateBrcs = async (newBrcsList) => {
    try {
      setFeedback(null);
      await api.put(`/admin/users/experts/${selectedUser.id}/brcs`, { brcCodes: newBrcsList });
      // Update local state
      setSelectedUser({ ...selectedUser, assignedBrcs: newBrcsList });
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, assignedBrcs: newBrcsList } : u));
      setFeedback({ type: 'success', text: 'BRCs updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update BRCs.' });
    }
  };

  const handleToggleBrc = (brcCode) => {
    const currentBrcs = selectedUser.assignedBrcs || [];
    let newBrcs;
    if (currentBrcs.includes(brcCode)) {
      newBrcs = currentBrcs.filter(b => b !== brcCode);
    } else {
      newBrcs = [...currentBrcs, brcCode];
    }
    handleUpdateBrcs(newBrcs);
  };

  return createPortal(
    <div style={styles.backdrop}>
      {/* Click-away overlay */}
      <div style={{ position: 'absolute', inset: 0 }} onClick={onClose} />

      <div className="animate-fade-in-up" style={styles.panel}>

        {/* ── Header ── */}
        <div style={styles.header}>
          <div>
            <h3
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: '#1e1b4b', letterSpacing: '0.05em', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {selectedUser ? (
                <>
                  <button
                    onClick={() => setSelectedUser(null)}
                    style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e1b4b', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
                  </button>
                  Manage {entityName}: {selectedUser.name || selectedUser.email}
                </>
              ) : (
                `Manage ${entityName}`
              )}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: 0 }}>
              {selectedUser ? 'View details, assign Hubs, and track attendance.' : 'Select a user to view their dashboard.'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e1b4b', transition: 'background 0.2s', flexShrink: 0 }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* ── Body ── */}
        <div style={styles.body}>

          {/* Feedback */}
          {feedback && (
            <div style={{
              padding: '13px 16px', borderRadius: '12px', marginBottom: '20px',
              fontSize: '0.875rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: '8px',
              background: feedback.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
              color: feedback.type === 'error' ? '#dc2626' : '#16a34a',
              border: `1px solid ${feedback.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {feedback.type === 'error' ? 'error' : 'check_circle'}
              </span>
              {feedback.text}
            </div>
          )}

          {!selectedUser ? (
            <>
              {/* Search Bar */}
              <div style={{ position: 'relative', marginBottom: '20px' }}>
                <span className="material-symbols-outlined" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: '20px', pointerEvents: 'none' }}>
                  search
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search for a ${entityName} by name or email...`}
                  style={styles.glassInput}
                  autoFocus
                  onFocus={e => { e.target.style.borderColor = '#1e1b4b'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.9)'; e.target.style.boxShadow = 'none'; }}
                />
              </div>

              {/* List */}
              <div style={{ overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredUsers.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#475569', padding: '40px 0' }}>No records found.</p>
                ) : (
                  filteredUsers.map(u => {
                    const uniqueId = type === 'labs' ? u.code : u.id;
                    return (
                      <button
                        key={uniqueId}
                        onClick={() => setSelectedUser(u)}
                        style={styles.listItemBtn}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)';
                          e.currentTarget.style.background = 'rgba(238,236,255,0.7)';
                          e.currentTarget.style.boxShadow = '0 4px 18px rgba(99,102,241,0.12)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.78)';
                          e.currentTarget.style.background = 'rgba(255,255,255,0.65)';
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.05)';
                        }}
                      >
                        <div>
                          <h4 style={{ fontWeight: 700, color: '#1e1b4b', margin: '0 0 2px', fontSize: '0.95rem' }}>{u.name || 'Unnamed'}</h4>
                          <p style={{ fontSize: '0.825rem', color: '#475569', margin: 0 }}>{u.email}</p>
                          {type === 'experts' && (
                            <p style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#475569', marginTop: '4px', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {(u.assignedBrcs && u.assignedBrcs.length > 0) ? u.assignedBrcs.join(', ') : 'No hubs assigned'}
                            </p>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {type === 'experts' && (
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '4px 10px', background: 'rgba(99,102,241,0.12)', color: '#1e1b4b', borderRadius: '8px', whiteSpace: 'nowrap' }}>
                              {(u.assignedBrcs || []).length} Hubs
                            </span>
                          )}
                          <span className="material-symbols-outlined" style={{ color: '#94a3b8' }}>chevron_right</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {type !== 'experts' ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#475569' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '3rem', opacity: 0.4, display: 'block', marginBottom: '12px' }}>construction</span>
                  <p>Detailed management is currently only fully supported for STREAM Experts.</p>
                </div>
              ) : (
                <>
                  {/* Profile Info */}
                  <div style={styles.innerCard}>
                    <h4 style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#475569', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#1e1b4b' }}>person</span>
                      Profile Information
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <p style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Name</p>
                        <p style={{ fontWeight: 600, color: '#1e1b4b', fontSize: '1rem', margin: 0 }}>{selectedUser.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Email</p>
                        <p style={{ fontWeight: 600, color: '#1e1b4b', fontSize: '1rem', margin: 0 }}>{selectedUser.email}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>District</p>
                        <p style={{ fontWeight: 600, color: '#1e1b4b', fontSize: '1rem', margin: 0 }}>{selectedUser.district || 'All Districts'}</p>
                      </div>
                    </div>
                  </div>

                  {/* BRC Assignment */}
                  <div style={{ ...styles.innerCard, overflow: 'visible' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                        <h4 style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#475569', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#1e1b4b' }}>assignment_ind</span>
                          Assigned STREAM Hubs ({assignedCodes.length})
                        </h4>

                        {/* BRC Search */}
                        <div style={{ position: 'relative', width: '280px', zIndex: 60 }}>
                          <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: '16px', pointerEvents: 'none' }}>search</span>
                          <input
                            type="text"
                            value={brcSearch}
                            onChange={(e) => setBrcSearch(e.target.value)}
                            placeholder="Search to assign hubs..."
                            style={{ ...styles.glassInput, padding: '9px 12px 9px 34px', fontSize: '0.825rem' }}
                            onFocus={e => { e.target.style.borderColor = '#1e1b4b'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                            onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.9)'; e.target.style.boxShadow = 'none'; }}
                          />

                          {/* Dropdown */}
                          {brcSearch && (
                            <div style={{
                              position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                              background: 'rgba(255,255,255,0.95)',
                              backdropFilter: 'blur(20px)',
                              WebkitBackdropFilter: 'blur(20px)',
                              border: '1px solid rgba(99,102,241,0.15)',
                              borderRadius: '14px',
                              boxShadow: '0 12px 40px rgba(30,27,75,0.15)',
                              overflow: 'hidden',
                              maxHeight: '250px',
                              display: 'flex', flexDirection: 'column',
                              zIndex: 70,
                            }}>
                              {searchResults.length > 0 ? (
                                <div style={{ overflowY: 'auto', padding: '6px' }} className="custom-scrollbar">
                                  {searchResults.map(brc => (
                                    <button
                                      key={brc.code}
                                      onClick={() => { handleToggleBrc(brc.code); setBrcSearch(''); }}
                                      style={{ width: '100%', textAlign: 'left', padding: '9px 12px', borderRadius: '10px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'background 0.15s' }}
                                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.08)'}
                                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                      <div>
                                        <p style={{ fontWeight: 700, color: '#1e1b4b', fontSize: '0.85rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{brc.location}/{brc.name}</p>
                                        <p style={{ fontSize: '0.65rem', color: '#475569', margin: '2px 0 0' }}>{brc.code} • {brc.district}</p>
                                      </div>
                                      <span className="material-symbols-outlined" style={{ color: '#1e1b4b', fontSize: '16px' }}>add_circle</span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <div style={{ padding: '14px', textAlign: 'center', fontSize: '0.775rem', color: '#475569' }}>
                                  No unassigned hubs found.
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Assigned Tags */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', position: 'relative', zIndex: 10 }}>
                        {assignedBrcsList.map(brc => (
                          <div
                            key={brc.code}
                            style={{
                              padding: '6px 12px', borderRadius: '10px',
                              fontSize: '0.825rem', fontWeight: 700,
                              display: 'flex', alignItems: 'center', gap: '8px',
                              background: 'rgba(99,102,241,0.1)',
                              color: '#1e1b4b',
                              border: '1px solid rgba(99,102,241,0.25)',
                            }}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{brc.location}/{brc.name}</span>
                            <button
                              onClick={() => handleToggleBrc(brc.code)}
                              style={{ width: '20px', height: '20px', borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e1b4b', transition: 'background 0.15s, color 0.15s' }}
                              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; e.currentTarget.style.color = '#dc2626'; }}
                              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1e1b4b'; }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>close</span>
                            </button>
                          </div>
                        ))}
                        {assignedCodes.length === 0 && (
                          <p style={{ fontSize: '0.875rem', color: '#475569', fontStyle: 'italic' }}>This expert has no hubs assigned. Use the search to add hubs.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Attendance Log */}
                  <div style={{ ...styles.innerCard, flexGrow: 1, minHeight: '300px' }}>
                    <h4 style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#475569', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#1e1b4b' }}>event_available</span>
                      Attendance &amp; Submissions
                    </h4>

                    {eventsLoading ? (
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
                        <span className="material-symbols-outlined animate-spin" style={{ color: '#1e1b4b', fontSize: '2.5rem' }}>refresh</span>
                      </div>
                    ) : expertEvents.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '32px 0', color: '#475569' }}>
                        <p>No events submitted yet.</p>
                      </div>
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', textAlign: 'left', fontSize: '0.85rem', whiteSpace: 'nowrap', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.12)' }}>
                              {['Date', 'Event Name', 'Hub Code', 'Status'].map(h => (
                                <th key={h} style={{ padding: '10px 14px', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#475569', fontWeight: 700 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {expertEvents.map(e => (
                              <tr
                                key={e.id}
                                style={{ borderBottom: '1px solid rgba(99,102,241,0.06)', cursor: 'pointer', transition: 'background 0.15s' }}
                                onClick={() => setSelectedEventForView(e)}
                                onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(99,102,241,0.05)'}
                                onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                              >
                                <td style={{ padding: '11px 14px', fontWeight: 500, color: '#1e293b' }}>
                                  {new Date(e.locationTimestamp && !isNaN(Number(e.locationTimestamp)) ? Number(e.locationTimestamp) : (e.locationTimestamp || e.createdAt)).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '11px 14px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', color: '#1e293b' }} title={e.name}>{e.name || 'Untitled'}</td>
                                <td style={{ padding: '11px 14px', fontFamily: 'monospace', fontSize: '0.75rem', color: '#475569' }}>{e.brcCode}</td>
                                <td style={{ padding: '11px 14px' }}>
                                  <span style={{
                                    padding: '4px 10px', borderRadius: '7px',
                                    fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em',
                                    background: e.status === 'SUBMITTED' ? 'rgba(34,197,94,0.12)' : 'rgba(99,102,241,0.12)',
                                    color: e.status === 'SUBMITTED' ? '#16a34a' : '#d97706',
                                  }}>
                                    {e.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Event Overview Modal */}
      {selectedEventForView && (
        <EventReportModal
          brcCode={selectedEventForView.brcCode}
          brcName={allBrcs.find(b => b.code === selectedEventForView.brcCode)?.name || 'Unknown Hub'}
          existingEvent={selectedEventForView}
          isReadOnly={true}
          onClose={() => setSelectedEventForView(null)}
          onRefresh={() => {}}
        />
      )}
    </div>,
    document.body
  );
}
