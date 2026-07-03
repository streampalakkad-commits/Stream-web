import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

/* ─── Shared style tokens ─── */
const glassCard = {
  background: 'rgba(255,255,255,0.65)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '18px',
};

const glassInput = {
  background: 'rgba(255,255,255,0.6)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.8)',
  borderRadius: '10px',
  padding: '12px 16px 12px 42px',
  color: '#1e293b',
  fontSize: '14px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};

const btnPrimary = {color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  boxShadow: '0 4px 14px rgba(99,102,241,0.36)',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const btnSecondary = {
  background: 'rgba(255,255,255,0.6)',
  border: '1px solid rgba(99,102,241,0.2)',
  color: '#1e1b4b',
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'background 0.2s',
};

export default function ExpertManagementPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [expert, setExpert] = useState(null);
  const [allBrcs, setAllBrcs] = useState([]);
  const [assignedCodes, setAssignedCodes] = useState([]);
  const [expertEvents, setExpertEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [brcSearch, setBrcSearch] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [expertsRes, brcsRes, eventsRes] = await Promise.all([
          api.get('/admin/users/experts'),
          api.get('/brcs'),
          api.get(`/events?expertId=${id}`)
        ]);
        
        const foundExpert = expertsRes.data.find(e => e.id === id);
        if (foundExpert) {
          setExpert(foundExpert);
          setAssignedCodes(foundExpert.assignedBrcs || []);
        } else {
          setFeedback({ type: 'error', text: 'Expert not found' });
        }
        
        setAllBrcs(brcsRes.data);
        setExpertEvents(eventsRes.data || []);
      } catch (err) {
        console.error(err);
        setFeedback({ type: 'error', text: 'Failed to fetch data' });
      } finally {
        setLoading(false);
        setEventsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const assignedBrcs = allBrcs.filter(b => assignedCodes.includes(b.code));
  
  const searchLower = brcSearch.trim().toLowerCase();
  const searchResults = searchLower 
    ? allBrcs.filter(b => 
        !assignedCodes.includes(b.code) && 
        (b.name.toLowerCase().includes(searchLower) || b.code.toLowerCase().includes(searchLower) || b.district.toLowerCase().includes(searchLower))
      ).slice(0, 8)
    : [];

  const handleAddBrc = (code) => {
    if (!assignedCodes.includes(code)) {
      setAssignedCodes([...assignedCodes, code]);
    }
    setBrcSearch('');
  };

  const handleRemoveBrc = (code) => {
    setAssignedCodes(assignedCodes.filter(c => c !== code));
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await api.put(`/admin/users/experts/${id}/brcs`, { brcCodes: assignedCodes });
      setFeedback({ type: 'success', text: 'Expert assigned BRCs updated successfully!' });
      setTimeout(() => navigate('/admin'), 2000);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update expert BRCs.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#edf0fb 0%,#f3eef8 35%,#fce8f3 65%,#fef0eb 100%)' }}>
        <span className="material-symbols-outlined animate-spin" style={{ fontSize: '40px', color: '#1e1b4b' }}>refresh</span>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(145deg,#edf0fb 0%,#f3eef8 35%,#fce8f3 65%,#fef0eb 100%)', display: 'flex', flexDirection: 'column' }}>
      
      {/* ── Sticky Header ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.8)', padding: '16px 32px', display: 'flex', alignItems: 'center', gap: '24px' }}>
        <button 
          onClick={() => navigate('/admin')}
          style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', transition: 'background 0.2s' }}
          onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.9)'}
          onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.6)'}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
        </button>
        <h1 style={{ margin: 0, fontFamily: "'Bebas Neue', sans-serif", fontSize: '28px', color: '#1e1b4b', letterSpacing: '0.05em' }}>
          Expert Management
        </h1>
      </div>

      <div style={{ padding: '32px', flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {feedback && (
            <div style={{ padding: '16px', borderRadius: '14px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', background: feedback.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)', color: feedback.type === 'error' ? '#dc2626' : '#15803d', border: `1px solid ${feedback.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}` }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                {feedback.type === 'error' ? 'error' : 'check_circle'}
              </span>
              {feedback.text}
            </div>
          )}

          {expert && (
            <>
              {/* Profile Overview Card */}
              <div style={{ ...glassCard, padding: '32px', display: 'flex', alignItems: 'center', gap: '24px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '200px', background: 'linear-gradient(to left, rgba(99,102,241,0.1), transparent)', pointerEvents: 'none' }}></div>
                <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '40px', color: '#1e1b4b' }}>person</span>
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#1e1b4b' }}>{expert.name}</h2>
                  <p style={{ margin: '4px 0 0', color: '#475569', fontSize: '15px', fontWeight: 500 }}>{expert.email}</p>
                </div>
              </div>

              {/* Assignments Section */}
              <div style={{ ...glassCard, display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ color: '#1e1b4b' }}>school</span>
                    Assigned BRCs ({assignedBrcs.length})
                  </h4>
                  <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
                    <span className="material-symbols-outlined" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#1e1b4b', fontSize: '18px', pointerEvents: 'none' }}>search</span>
                    <input 
                      type="text" 
                      value={brcSearch}
                      onChange={(e) => setBrcSearch(e.target.value)}
                      placeholder="Search to assign additional hubs..."
                      style={glassInput}
                      onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'}
                      onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'}
                    />
                    {/* Dropdown */}
                    {brcSearch && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', ...glassCard, padding: '8px', zIndex: 10, maxHeight: '240px', overflowY: 'auto', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' }}>
                        {searchResults.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {searchResults.map(brc => (
                              <button
                                key={brc.code}
                                onClick={() => handleAddBrc(brc.code)}
                                style={{ width: '100%', textAlign: 'left', padding: '12px 16px', background: 'transparent', border: 'none', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'background 0.2s' }}
                                onMouseEnter={e=>e.currentTarget.style.background='rgba(99,102,241,0.08)'}
                                onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                              >
                                <div>
                                  <p style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '14px' }}>{brc.location}/{brc.name}</p>
                                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#475569' }}>{brc.code} &bull; {brc.district}</p>
                                </div>
                                <span className="material-symbols-outlined" style={{ color: '#1e1b4b', fontSize: '20px' }}>add_circle</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div style={{ padding: '16px', textAlign: 'center', color: '#475569', fontSize: '13px' }}>
                            No matching unassigned BRCs found.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '24px' }}>
                  {assignedBrcs.length === 0 ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: '#475569', background: 'rgba(255,255,255,0.4)', borderRadius: '14px', border: '1px dashed rgba(255,255,255,0.8)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '32px', opacity: 0.5, marginBottom: '8px' }}>map</span>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>No BRCs currently assigned to this expert.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
                      {assignedBrcs.map(brc => (
                        <div key={brc.code} style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: '16px', padding: '20px', position: 'relative', display: 'flex', flexDirection: 'column', gap: '12px', transition: 'border-color 0.2s, background 0.2s' }}>
                          <div style={{ paddingRight: '32px' }}>
                            <p style={{ margin: 0, fontWeight: 800, color: '#1e1b4b', fontSize: '15px', lineHeight: 1.3 }}>{brc.location}/{brc.name}</p>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                            <span style={{ padding: '4px 8px', background: 'rgba(99,102,241,0.1)', color: '#4338ca', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{brc.code}</span>
                            <span style={{ padding: '4px 8px', background: 'rgba(255,255,255,0.7)', color: '#475569', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{brc.district}</span>
                          </div>
                          <button 
                            onClick={() => handleRemoveBrc(brc.code)}
                            style={{ position: 'absolute', top: '16px', right: '16px', width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.2)'}
                            onMouseLeave={e=>e.currentTarget.style.background='rgba(239,68,68,0.1)'}
                            title="Remove BRC"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Save Footer */}
                <div style={{ padding: '20px 24px', background: 'rgba(255,255,255,0.4)', borderTop: '1px solid rgba(255,255,255,0.6)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button onClick={() => navigate('/admin')} style={btnSecondary} onMouseEnter={e=>e.target.style.background='rgba(255,255,255,0.8)'} onMouseLeave={e=>e.target.style.background='rgba(255,255,255,0.6)'}>
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving || loading} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }} onMouseEnter={e=>{if(!saving){e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(99,102,241,0.4)'}}} onMouseLeave={e=>{if(!saving){e.target.style.transform='';e.target.style.boxShadow='0 4px 14px rgba(99,102,241,0.36)'}}}>
                    {saving ? (
                      <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '18px' }}>refresh</span> Saving...</>
                    ) : (
                      <><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span> Save Assignments</>
                    )}
                  </button>
                </div>
              </div>

              {/* Attendance Log Card */}
              <div style={{ ...glassCard, display: 'flex', flexDirection: 'column', minHeight: '300px' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ color: '#1e1b4b' }}>event_available</span>
                    Attendance & Submissions
                  </h4>
                </div>
                <div style={{ padding: '24px', flexGrow: 1 }}>
                  {eventsLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
                      <span className="material-symbols-outlined animate-spin" style={{ color: '#1e1b4b', fontSize: '32px' }}>refresh</span>
                    </div>
                  ) : expertEvents.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 0', color: '#475569', background: 'rgba(255,255,255,0.4)', borderRadius: '14px', border: '1px dashed rgba(255,255,255,0.8)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '32px', opacity: 0.5, marginBottom: '8px' }}>pending_actions</span>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '14px' }}>No events submitted yet.</p>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.6)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', whiteSpace: 'nowrap' }}>
                        <thead style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                          <tr>
                            <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                            <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event Name</th>
                            <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hub Code</th>
                            <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expertEvents.map((e, idx) => (
                            <tr key={e.id} style={{ background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.4)', borderBottom: '1px solid rgba(255,255,255,0.4)' }}>
                              <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{new Date(e.date || e.createdAt).toLocaleDateString()}</td>
                              <td style={{ padding: '16px', fontSize: '14px', color: '#1e293b', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis' }} title={e.name}>{e.name || 'Untitled'}</td>
                              <td style={{ padding: '16px', fontSize: '13px', fontFamily: 'monospace', color: '#475569' }}>{e.brcCode}</td>
                              <td style={{ padding: '16px', textAlign: 'center' }}>
                                <span style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', background: e.status === 'SUBMITTED' ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.15)', color: e.status === 'SUBMITTED' ? '#15803d' : '#b45309' }}>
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
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
