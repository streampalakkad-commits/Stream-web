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
  padding: '12px 16px',
  color: '#1e293b',
  fontSize: '15px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: '#334155',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: '6px'
};

const btnPrimary = {color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  display: 'inline-flex',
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

export default function BrcManagementPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  
  const [brc, setBrc] = useState(null);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('details'); // 'details', 'stock', 'reports'
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    district: '',
    location: '',
    inchargeName: '',
    issues: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/brcs'),
      api.get(`/events?brcCode=${code}`)
    ])
      .then(([brcRes, eventsRes]) => {
        const found = brcRes.data.find(b => b.code === code);
        if (found) {
          setBrc(found);
          setFormData({ 
            name: found.name || '', 
            district: found.district || '', 
            location: found.location || '',
            inchargeName: found.inchargeName || '',
            issues: found.issues || ''
          });
        } else {
          setFeedback({ type: 'error', text: 'BRC not found' });
        }
        setEvents(eventsRes.data || []);
      })
      .catch(() => setFeedback({ type: 'error', text: 'Failed to fetch BRC data' }))
      .finally(() => setLoading(false));
  }, [code]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await api.put(`/brcs/${code}`, formData);
      setFeedback({ type: 'success', text: 'BRC Details updated successfully!' });
      setBrc({ ...brc, ...formData });
      setIsEditing(false);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update BRC details.' });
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
          Manage STREAM Hub
        </h1>
        {brc && (
          <span style={{ padding: '4px 10px', background: 'rgba(99,102,241,0.1)', color: '#4338ca', borderRadius: '8px', fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {code}
          </span>
        )}
      </div>

      <div style={{ padding: '32px', flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: '1100px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {feedback && (
            <div style={{ padding: '16px', borderRadius: '14px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', background: feedback.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)', color: feedback.type === 'error' ? '#dc2626' : '#15803d', border: `1px solid ${feedback.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}` }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                {feedback.type === 'error' ? 'error' : 'check_circle'}
              </span>
              {feedback.text}
            </div>
          )}

          {/* ── Tabs Container ── */}
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.4)', padding: '6px', borderRadius: '16px', alignSelf: 'flex-start', border: '1px solid rgba(255,255,255,0.6)' }}>
            {['details', 'stock', 'reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  background: activeTab === tab ? '#fff' : 'transparent',
                  color: activeTab === tab ? '#1e1b4b' : '#475569',
                  fontWeight: 800,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  boxShadow: activeTab === tab ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                {tab === 'details' && 'Hub Details'}
                {tab === 'stock' && 'Stock Status'}
                {tab === 'reports' && 'Reported Events'}
              </button>
            ))}
          </div>
          
          {/* ── TAB CONTENT ── */}
          
          {/* DETAILS TAB */}
          {activeTab === 'details' && brc && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Stats Overview */}
              <div style={{ ...glassCard, padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={labelStyle}>Total Events Conducted</span>
                  <span style={{ fontSize: '36px', fontWeight: 900, color: '#1e1b4b' }}>{events.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={labelStyle}>Footfall (Students)</span>
                  <span style={{ fontSize: '36px', fontWeight: 900, color: '#1e293b' }}>{events.reduce((sum, e) => sum + (e.studentsCount || 0), 0)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={labelStyle}>Footfall (Teachers)</span>
                  <span style={{ fontSize: '36px', fontWeight: 900, color: '#1e293b' }}>{events.reduce((sum, e) => sum + (e.teachersCount || 0), 0)}</span>
                </div>
              </div>

              {/* Form / Details Card */}
              <div style={{ ...glassCard, display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '32px' }}>
                  {!isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div>
                        <label style={labelStyle}>Hub Name</label>
                        <p style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#1e1b4b' }}>{brc.location ? brc.location + '/' + brc.name : brc.name || 'N/A'}</p>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                        <div>
                          <label style={labelStyle}>In-charge Name</label>
                          <p style={{ margin: 0, fontSize: '16px', color: '#1e293b', fontWeight: 500 }}>{brc.inchargeName || 'Not Assigned'}</p>
                        </div>
                        <div>
                          <label style={labelStyle}>District</label>
                          <p style={{ margin: 0, fontSize: '16px', color: '#1e293b', fontWeight: 500 }}>{brc.district || 'N/A'}</p>
                        </div>
                        <div>
                          <label style={labelStyle}>Location / Block</label>
                          <p style={{ margin: 0, fontSize: '16px', color: '#1e293b', fontWeight: 500 }}>{brc.location || 'N/A'}</p>
                        </div>
                      </div>
                      <div>
                        <label style={labelStyle}>Issues / Notes</label>
                        <p style={{ margin: 0, fontSize: '15px', color: '#475569', background: 'rgba(255,255,255,0.4)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.8)', whiteSpace: 'pre-wrap' }}>
                          {brc.issues || 'No reported issues or notes.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form id="brc-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div>
                        <label style={labelStyle}>Hub Name</label>
                        <input required name="name" value={formData.name} onChange={handleChange} type="text" style={glassInput} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                        <div>
                          <label style={labelStyle}>In-charge Name</label>
                          <input name="inchargeName" value={formData.inchargeName} onChange={handleChange} type="text" style={glassInput} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'} />
                        </div>
                        <div>
                          <label style={labelStyle}>District</label>
                          <input required name="district" value={formData.district} onChange={handleChange} type="text" style={glassInput} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'} />
                        </div>
                        <div>
                          <label style={labelStyle}>Location / Block</label>
                          <input required name="location" value={formData.location} onChange={handleChange} type="text" style={glassInput} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'} />
                        </div>
                      </div>
                      <div>
                        <label style={labelStyle}>Issues / Notes</label>
                        <textarea name="issues" value={formData.issues} onChange={handleChange} rows="4" style={{ ...glassInput, resize: 'vertical' }} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.8)'} placeholder="Describe any hardware issues, general notes, or constraints here..."></textarea>
                      </div>
                    </form>
                  )}
                </div>

                {/* Card Footer */}
                <div style={{ padding: '20px 32px', background: 'rgba(255,255,255,0.4)', borderTop: '1px solid rgba(255,255,255,0.6)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  {!isEditing ? (
                    <button type="button" onClick={() => setIsEditing(true)} style={btnPrimary} onMouseEnter={e=>{e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(99,102,241,0.4)'}} onMouseLeave={e=>{e.target.style.transform='';e.target.style.boxShadow='0 4px 14px rgba(99,102,241,0.36)'}}>
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit</span> Edit Hub Details
                    </button>
                  ) : (
                    <>
                      <button type="button" onClick={() => {
                        setIsEditing(false);
                        setFormData({ 
                          name: brc.name || '', 
                          district: brc.district || '', 
                          location: brc.location || '',
                          inchargeName: brc.inchargeName || '',
                          issues: brc.issues || ''
                        });
                      }} style={btnSecondary} onMouseEnter={e=>e.target.style.background='rgba(255,255,255,0.8)'} onMouseLeave={e=>e.target.style.background='rgba(255,255,255,0.6)'}>
                        Cancel
                      </button>
                      <button form="brc-form" type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }} onMouseEnter={e=>{if(!saving){e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(99,102,241,0.4)'}}} onMouseLeave={e=>{if(!saving){e.target.style.transform='';e.target.style.boxShadow='0 4px 14px rgba(99,102,241,0.36)'}}}>
                        {saving ? (
                          <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '18px' }}>refresh</span> Saving...</>
                        ) : (
                          <><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span> Save Changes</>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STOCK STATUS TAB */}
          {activeTab === 'stock' && (
            <div style={{ ...glassCard, padding: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#1e1b4b' }}>Inventory Overview</h3>
                <button style={btnPrimary} onMouseEnter={e=>{e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(99,102,241,0.4)'}} onMouseLeave={e=>{e.target.style.transform='';e.target.style.boxShadow='0 4px 14px rgba(99,102,241,0.36)'}}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
                  Add Stock
                </button>
              </div>
              
              <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.6)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', whiteSpace: 'nowrap' }}>
                  <thead style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                    <tr>
                      <th style={{ padding: '16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Item Code</th>
                      <th style={{ padding: '16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Equipment Name</th>
                      <th style={{ padding: '16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Quantity</th>
                      <th style={{ padding: '16px', fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { code: 'RBT-001', name: 'Lego Mindstorms EV3', qty: 5, status: 'In Stock' },
                      { code: 'ARD-102', name: 'Arduino Uno R3 Kit', qty: 12, status: 'In Stock' },
                      { code: 'SDR-045', name: 'Soldering Iron Set', qty: 0, status: 'Out of Stock' }
                    ].map((item, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.4)', borderBottom: '1px solid rgba(255,255,255,0.4)' }}>
                        <td style={{ padding: '16px', fontSize: '13px', fontFamily: 'monospace', color: '#475569' }}>{item.code}</td>
                        <td style={{ padding: '16px', fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>{item.name}</td>
                        <td style={{ padding: '16px', fontSize: '15px', fontWeight: 800, color: '#1e1b4b', textAlign: 'right' }}>{item.qty}</td>
                        <td style={{ padding: '16px', textAlign: 'right' }}>
                          <span style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', background: item.qty > 0 ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: item.qty > 0 ? '#15803d' : '#dc2626' }}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === 'reports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px', color: '#1e1b4b' }}>assessment</span>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#1e1b4b' }}>Submitted Reports</h2>
              </div>
              
              {events.length === 0 ? (
                <div style={{ ...glassCard, padding: '48px 32px', textAlign: 'center', color: '#475569' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.3, marginBottom: '16px' }}>folder_open</span>
                  <h3 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#1e293b' }}>No Reports Found</h3>
                  <p style={{ margin: 0, fontSize: '15px' }}>No expert has submitted an event report for this hub yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {events.map((event) => {
                    const isExpanded = expandedEventId === event.id;
                    return (
                      <div key={event.id} style={{ ...glassCard, overflow: 'hidden', transition: 'all 0.3s' }}>
                        
                        {/* Header Row */}
                        <div 
                          style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer', transition: 'background 0.2s', background: isExpanded ? 'rgba(255,255,255,0.4)' : 'transparent' }}
                          onClick={() => setExpandedEventId(isExpanded ? null : event.id)}
                          onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.6)'}
                          onMouseLeave={e=>e.currentTarget.style.background=isExpanded ? 'rgba(255,255,255,0.4)' : 'transparent'}
                        >
                          <div style={{ width: '64px', height: '64px', borderRadius: '12px', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.8)', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {event.photos && event.photos.length > 0 ? (
                              <img src={`${import.meta.env.VITE_API_URL || '/api'}${event.photos[0]}`} alt="Thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span className="material-symbols-outlined" style={{ fontSize: '28px', color: '#94a3b8' }}>image</span>
                            )}
                          </div>
                          <div style={{ flexGrow: 1 }}>
                            <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800, color: '#1e1b4b' }}>{event.name}</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>school</span>
                                {event.studentsCount || 0} Students
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>person</span>
                                {event.teachersCount || 0} Teachers
                              </span>
                            </div>
                          </div>
                          <div style={{ paddingRight: '8px', color: '#64748b' }}>
                            <span className="material-symbols-outlined" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
                              expand_more
                            </span>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.3)' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '16px' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>calendar_today</span>
                                {new Date(event.date || event.createdAt).toLocaleDateString()}
                              </span>
                              <span style={{ opacity: 0.3 }}>&bull;</span>
                              {event.venueType === 'OTHER_VENUE' && event.venueValue ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1e1b4b' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>location_on</span>
                                  {event.venueValue}
                                </span>
                              ) : (
                                <span>At {brc.location}/{brc.name}</span>
                              )}
                              
                              {event.latitude && event.longitude && (
                                <>
                                  <span style={{ opacity: 0.3 }}>&bull;</span>
                                  <a href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(34,197,94,0.1)', color: '#15803d', padding: '4px 8px', borderRadius: '12px', border: '1px solid rgba(34,197,94,0.2)', textDecoration: 'none', transition: 'background 0.2s' }} onMouseEnter={e=>e.currentTarget.style.background='rgba(34,197,94,0.2)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(34,197,94,0.1)'} title="View on Google Maps">
                                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>my_location</span>
                                    GPS: {parseFloat(event.latitude).toFixed(4)}, {parseFloat(event.longitude).toFixed(4)}
                                  </a>
                                </>
                              )}
                            </div>
                            
                            <div style={{ fontSize: '15px', color: '#334155', lineHeight: 1.6, marginBottom: '24px', whiteSpace: 'pre-wrap' }}>
                              {event.description}
                            </div>

                            {event.photos && event.photos.length > 0 && (
                              <div>
                                <p style={labelStyle}>All Photos</p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
                                  {event.photos.map((photo, idx) => (
                                    <div key={idx} style={{ width: '100px', height: '100px', borderRadius: '12px', overflow: 'hidden', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.8)' }}>
                                      <img src={`${import.meta.env.VITE_API_URL || '/api'}${photo}`} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
