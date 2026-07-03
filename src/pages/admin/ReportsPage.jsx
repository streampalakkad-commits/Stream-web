import React, { useState, useEffect, useMemo } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';

/* ─── Shared style tokens (inline-only, no Tailwind color tokens) ─── */
const glass = {
  background: 'rgba(255,255,255,0.65)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '18px',
};

const glassInput = {
  background: 'rgba(255,255,255,0.6)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '12px',
  padding: '10px 16px',
  color: '#1e293b',
  fontSize: '14px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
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
  gap: '8px',
  justifyContent: 'center',
  boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const btnGlass = {
  background: 'rgba(255,255,255,0.55)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  justifyContent: 'center',
  color: '#1e1b4b',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const sectionHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '18px',
};

const accentBar = {
  width: '4px',
  height: '28px',
  borderRadius: '4px',
  background: 'linear-gradient(180deg,#2563eb,#1d4ed8)',
  flexShrink: 0,
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#334155',
  marginBottom: '8px',
};

export default function ReportsPage() {
  const { user } = useAuth();
  const [brcs, setBrcs] = useState([]);
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedBrc, setSelectedBrc] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedExpert, setSelectedExpert] = useState('');
  const [previewEvents, setPreviewEvents] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/brcs'),
      api.get('/admin/users/experts').catch(() => ({ data: [] }))
    ])
      .then(([brcsRes, expertsRes]) => {
        setBrcs(brcsRes.data || []);
        setExperts(expertsRes.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const districts = useMemo(() => {
    const d = new Set(brcs.map(b => b.district).filter(Boolean));
    return Array.from(d).sort();
  }, [brcs]);

  const filteredBrcs = useMemo(() => {
    if (!selectedDistrict) return brcs;
    return brcs.filter(b => b.district === selectedDistrict);
  }, [brcs, selectedDistrict]);

  useEffect(() => {
    const fetchPreview = async () => {
      setPreviewLoading(true);
      try {
        let url = '/events';
        const params = new URLSearchParams();
        if (selectedDistrict) params.append('district', selectedDistrict);
        if (selectedBrc) params.append('brcCode', selectedBrc);
        if (selectedMonth) params.append('month', selectedMonth);
        if (selectedExpert) params.append('expertId', selectedExpert);
        if (params.toString()) url += '?' + params.toString();
        const res = await api.get(url);
        setPreviewEvents(res.data);
      } catch (err) {
        console.error('Failed to fetch preview data', err);
      } finally {
        setPreviewLoading(false);
      }
    };
    fetchPreview();
  }, [selectedDistrict, selectedBrc, selectedMonth, selectedExpert]);

  const handleDownload = (type) => {
    let url = `/events/export/${type}`;
    const params = new URLSearchParams();
    if (selectedDistrict) params.append('district', selectedDistrict);
    if (selectedBrc) params.append('brcCode', selectedBrc);
    if (selectedMonth) params.append('month', selectedMonth);
    if (selectedExpert) params.append('expertId', selectedExpert);
    if (params.toString()) url += '?' + params.toString();

    api.get(url, { responseType: 'blob' })
      .then(res => {
        const blob = res.data;
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `Event_Reports.${type === 'excel' ? 'xlsx' : 'pdf'}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(downloadUrl);
      })
      .catch(err => {
        console.error('Download error:', err);
        alert('Failed to download report. Please try again.');
      });
  };

  const handleMonthEndDownload = () => {
    let url = '/reports/month-end-pdf';
    if (selectedMonth) {
      url += `?month=${selectedMonth}&year=${new Date().getFullYear()}`;
    }
    api.get(url, { responseType: 'blob' })
      .then(res => {
        const blob = res.data;
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        const mName = selectedMonth ? `Month_${selectedMonth}` : 'All_Time';
        a.download = `Month_End_Report_${mName}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(downloadUrl);
      })
      .catch(err => {
        console.error('Download error:', err);
        alert('Failed to download Month-End report. Please try again.');
      });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', height: '100%' }}>
        <span className="material-symbols-outlined animate-spin" style={{ fontSize: '40px', color: '#1e1b4b' }}>refresh</span>
      </div>
    );
  }

  return (
    <div style={{ padding: '26px', width: '100%', height: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>

      {/* ── Header Card ── */}
      <div style={{ ...glass, padding: '24px 28px', marginBottom: '20px', flexShrink: 0 }}>
        {/* Section title with accent bar */}
        <div style={sectionHeaderStyle}>
          <div style={accentBar} />
          <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 900, color: '#1e1b4b', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.5px' }}>
            Events Report
          </h1>
        </div>

        {/* Filters row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          {/* District */}
          <div>
            <label style={labelStyle}>Filter by District</label>
            <select
              style={glassInput}
              value={selectedDistrict}
              onChange={(e) => { setSelectedDistrict(e.target.value); setSelectedBrc(''); }}
            >
              <option value="">All Districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* BRC / Hub */}
          <div>
            <label style={labelStyle}>Filter by STREAM Hub</label>
            <select
              style={{ ...glassInput, opacity: filteredBrcs.length === 0 ? 0.5 : 1 }}
              value={selectedBrc}
              onChange={(e) => setSelectedBrc(e.target.value)}
              disabled={filteredBrcs.length === 0}
            >
              <option value="">All Hubs</option>
              {filteredBrcs.map(b => <option key={b.code} value={b.code}>{b.location}/{b.name}</option>)}
            </select>
          </div>

          {/* Expert */}
          <div>
            <label style={labelStyle}>Filter by Expert</label>
            <select
              style={glassInput}
              value={selectedExpert}
              onChange={(e) => setSelectedExpert(e.target.value)}
            >
              <option value="">All Experts</option>
              {experts.map(expert => <option key={expert.id} value={expert.id}>{expert.name || expert.email}</option>)}
            </select>
          </div>

          {/* Month */}
          <div>
            <label style={labelStyle}>Filter by Month</label>
            <select
              style={glassInput}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="">All Time</option>
              <option value="1">January</option>
              <option value="2">February</option>
              <option value="3">March</option>
              <option value="4">April</option>
              <option value="5">May</option>
              <option value="6">June</option>
              <option value="7">July</option>
              <option value="8">August</option>
              <option value="9">September</option>
              <option value="10">October</option>
              <option value="11">November</option>
              <option value="12">December</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Data Preview Card ── */}
      <div style={{ ...glass, flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden', marginBottom: '20px' }}>
        {/* Table header bar */}
        <div style={{
          padding: '12px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.78)',
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(99,102,241,0.06)',
          borderRadius: '18px 18px 0 0',
        }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e1b4b' }}>
            Data Preview <span style={{ color: '#1e1b4b', fontWeight: 900 }}>({previewEvents.length} records)</span>
          </span>
          {previewLoading && (
            <span className="material-symbols-outlined animate-spin" style={{ color: '#1e1b4b', fontSize: '20px' }}>refresh</span>
          )}
        </div>

        {/* Scrollable content */}
        <div style={{ flexGrow: 1, overflowY: 'auto', position: 'relative' }}>
          {previewLoading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(6px)', zIndex: 20 }}>
              <span className="material-symbols-outlined animate-spin" style={{ color: '#1e1b4b', fontSize: '40px' }}>refresh</span>
            </div>
          )}

          {previewEvents.length === 0 && !previewLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#475569', fontSize: '14px' }}>
              No reports found for the selected filters.
            </div>
          ) : (
            <div>
              {/* Standard Events Table */}
              {previewEvents.filter(e => e.creatorRole !== 'STREAM_LAB').length > 0 && (
                <div style={{ marginBottom: '0' }}>
                  <div style={{ padding: '10px 20px', background: 'rgba(99,102,241,0.08)', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid rgba(99,102,241,0.12)' }}>
                    <h4 style={{ margin: 0, fontSize: '11px', fontWeight: 800, color: '#4338ca', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Programs Conducted</h4>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    <thead>
                      <tr style={{ background: 'rgba(99,102,241,0.06)', borderBottom: '1px solid rgba(255,255,255,0.78)' }}>
                        {['Date','Event Name','BRC Name','Teachers','Students','Tag','Status'].map(h => (
                          <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontWeight: 700, color: '#1e1b4b', fontSize: '12px' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewEvents.filter(e => e.creatorRole !== 'STREAM_LAB').map((e, idx) => (
                        <tr
                          key={e.id}
                          onClick={() => setSelectedEvent(e)}
                          style={{
                            cursor: 'pointer',
                            background: idx % 2 === 0 ? 'transparent' : 'rgba(99,102,241,0.03)',
                            borderBottom: '1px solid rgba(255,255,255,0.5)',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(99,102,241,0.07)'}
                          onMouseLeave={ev => ev.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(99,102,241,0.03)'}
                        >
                          <td style={{ padding: '12px 20px', color: '#1e293b' }}>{new Date(e.date || e.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 20px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', color: '#1e293b', fontWeight: 600 }} title={e.name}>{e.name}</td>
                          <td style={{ padding: '12px 20px', fontFamily: 'monospace', fontSize: '11px', color: '#475569' }}>{e.brcName || e.brcCode}</td>
                          <td style={{ padding: '12px 20px', color: '#475569' }}>{e.teachersCount || 0}</td>
                          <td style={{ padding: '12px 20px', color: '#475569' }}>{e.studentsCount || 0}</td>
                          <td style={{ padding: '12px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', background: e.tag === 'other event' ? 'rgba(99,102,241,0.15)' : 'rgba(59,130,246,0.15)', color: e.tag === 'other event' ? '#4338ca' : '#1d4ed8' }}>
                                {e.customTag || e.tag || 'N/A'}
                              </span>
                              {e.venueType === 'OTHER_BRC' && (
                                <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#b45309' }} title="Other Venue">share_location</span>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', background: e.status === 'SUBMITTED' ? 'rgba(22,163,74,0.15)' : 'rgba(217,119,6,0.15)', color: e.status === 'SUBMITTED' ? '#15803d' : '#b45309' }}>
                              {e.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Hub Events Table */}
              {previewEvents.filter(e => e.creatorRole === 'STREAM_LAB').length > 0 && (
                <div>
                  <div style={{ padding: '10px 20px', background: 'rgba(99,102,241,0.1)', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid rgba(99,102,241,0.2)', borderTop: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#b45309' }}>hub</span>
                    <h4 style={{ margin: 0, fontSize: '11px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Separate Hub Events</h4>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    <thead>
                      <tr style={{ background: 'rgba(99,102,241,0.06)', borderBottom: '1px solid rgba(99,102,241,0.2)' }}>
                        {['Date','Event Name','BRC Name','Teachers','Students','Tag','Status'].map(h => (
                          <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontWeight: 700, color: '#78350f', fontSize: '12px' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewEvents.filter(e => e.creatorRole === 'STREAM_LAB').map((e, idx) => (
                        <tr
                          key={e.id}
                          onClick={() => setSelectedEvent(e)}
                          style={{
                            cursor: 'pointer',
                            background: idx % 2 === 0 ? 'transparent' : 'rgba(99,102,241,0.04)',
                            borderBottom: '1px solid rgba(99,102,241,0.15)',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
                          onMouseLeave={ev => ev.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(99,102,241,0.04)'}
                        >
                          <td style={{ padding: '12px 20px', color: '#92400e' }}>{new Date(e.date || e.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 20px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', color: '#78350f', fontWeight: 700 }} title={e.name}>{e.name}</td>
                          <td style={{ padding: '12px 20px', fontFamily: 'monospace', fontSize: '11px', color: '#b45309' }}>{e.brcName || e.brcCode}</td>
                          <td style={{ padding: '12px 20px', color: '#92400e' }}>{e.teachersCount || 0}</td>
                          <td style={{ padding: '12px 20px', color: '#92400e' }}>{e.studentsCount || 0}</td>
                          <td style={{ padding: '12px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', background: e.tag === 'other event' ? 'rgba(99,102,241,0.2)' : 'rgba(59,130,246,0.2)', color: e.tag === 'other event' ? '#3730a3' : '#1e40af' }}>
                                {e.customTag || e.tag || 'N/A'}
                              </span>
                              {e.venueType === 'OTHER_BRC' && (
                                <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#b45309' }} title="Other Venue">share_location</span>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', background: 'rgba(99,102,241,0.2)', color: '#92400e' }}>
                              HUB UPLOAD
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Action Buttons ── */}
      <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <button
          onClick={() => handleDownload('excel')}
          disabled={previewLoading || previewEvents.length === 0}
          style={{ ...btnPrimary, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', opacity: (previewLoading || previewEvents.length === 0) ? 0.5 : 1, cursor: (previewLoading || previewEvents.length === 0) ? 'not-allowed' : 'pointer' }}
          onMouseEnter={ev => { if (!(previewLoading || previewEvents.length === 0)) { ev.currentTarget.style.transform='translateY(-2px)'; ev.currentTarget.style.boxShadow='0 8px 28px rgba(99,102,241,0.45)'; }}}
          onMouseLeave={ev => { ev.currentTarget.style.transform=''; ev.currentTarget.style.boxShadow='0 4px 20px rgba(99,102,241,0.35)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>table_chart</span>
          Download as Excel
        </button>

        <button
          onClick={() => handleDownload('pdf')}
          disabled={previewLoading || previewEvents.length === 0}
          style={{ ...btnPrimary, background: 'linear-gradient(135deg,#ef4444,#dc2626)', boxShadow: '0 4px 20px rgba(239,68,68,0.35)', opacity: (previewLoading || previewEvents.length === 0) ? 0.5 : 1, cursor: (previewLoading || previewEvents.length === 0) ? 'not-allowed' : 'pointer' }}
          onMouseEnter={ev => { if (!(previewLoading || previewEvents.length === 0)) { ev.currentTarget.style.transform='translateY(-2px)'; ev.currentTarget.style.boxShadow='0 8px 28px rgba(239,68,68,0.45)'; }}}
          onMouseLeave={ev => { ev.currentTarget.style.transform=''; ev.currentTarget.style.boxShadow='0 4px 20px rgba(239,68,68,0.35)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>picture_as_pdf</span>
          Download as PDF
        </button>

        <button
          onClick={handleMonthEndDownload}
          style={{ ...btnPrimary, background: 'linear-gradient(135deg,#d97706,#b45309)', boxShadow: '0 4px 20px rgba(217,119,6,0.35)' }}
          onMouseEnter={ev => { ev.currentTarget.style.transform='translateY(-2px)'; ev.currentTarget.style.boxShadow='0 8px 28px rgba(217,119,6,0.45)'; }}
          onMouseLeave={ev => { ev.currentTarget.style.transform=''; ev.currentTarget.style.boxShadow='0 4px 20px rgba(217,119,6,0.35)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>assessment</span>
          Generate Month-End Report
        </button>
      </div>

      {/* ── Event Details Modal ── */}
      {selectedEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ ...glass, width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', animation: 'fadeInUp 0.25s ease' }}>
            {/* Modal header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.78)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'sticky', top: 0, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)', borderRadius: '18px 18px 0 0', zIndex: 10, flexShrink: 0 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#1e1b4b', fontFamily: "'Inter', sans-serif" }}>
                  {selectedEvent.name}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                  {new Date(selectedEvent.date || selectedEvent.createdAt).toLocaleDateString()} &bull; {selectedEvent.brcCode}
                </p>
                {(selectedEvent.locationTimestamp || selectedEvent.createdAt) && (
                  <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#1e1b4b', fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>location_on</span>
                    GPS: {new Date(selectedEvent.locationTimestamp && !isNaN(Number(selectedEvent.locationTimestamp)) ? Number(selectedEvent.locationTimestamp) : (selectedEvent.locationTimestamp || selectedEvent.createdAt)).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0 }}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', flexGrow: 1 }}>
              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
                {[
                  { icon: 'school', label: 'Teachers', value: selectedEvent.teachersCount || 0, bg: 'rgba(99,102,241,0.1)', color: '#4338ca' },
                  { icon: 'groups', label: 'Students', value: selectedEvent.studentsCount || 0, bg: 'rgba(59,130,246,0.1)', color: '#1d4ed8' },
                ].map(stat => (
                  <div key={stat.label} style={{ background: stat.bg, borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.78)' }}>
                    <span className="material-symbols-outlined" style={{ color: stat.color, marginBottom: '4px', fontSize: '22px' }}>{stat.icon}</span>
                    <span style={{ fontSize: '24px', fontWeight: 800, color: '#1e1b4b' }}>{stat.value}</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '2px' }}>{stat.label}</span>
                  </div>
                ))}
                <div style={{ background: 'rgba(255,255,255,0.5)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.78)' }}>
                  <span className="material-symbols-outlined" style={{ color: '#475569', marginBottom: '4px', fontSize: '22px' }}>label</span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e1b4b', textAlign: 'center', lineHeight: 1.3, marginTop: '4px' }}>{selectedEvent.customTag || selectedEvent.tag || 'N/A'}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '4px' }}>Tag</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.5)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.78)' }}>
                  <span className="material-symbols-outlined" style={{ color: '#475569', marginBottom: '4px', fontSize: '22px' }}>info</span>
                  <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px', background: selectedEvent.status === 'SUBMITTED' ? 'rgba(22,163,74,0.15)' : 'rgba(217,119,6,0.15)', color: selectedEvent.status === 'SUBMITTED' ? '#15803d' : '#b45309' }}>
                    {selectedEvent.status}
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '4px' }}>Status</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: '11px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Description</h4>
                <div style={{ background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.78)', borderRadius: '14px', padding: '16px' }}>
                  <p style={{ margin: 0, color: '#1e293b', whiteSpace: 'pre-wrap', fontSize: '14px', lineHeight: 1.7 }}>
                    {selectedEvent.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              {/* Photos */}
              {selectedEvent.photos && selectedEvent.photos.length > 0 && (
                <div>
                  <h4 style={{ margin: '0 0 10px', fontSize: '11px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Photos ({selectedEvent.photos.length})</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
                    {selectedEvent.photos.map((photo, i) => (
                      <div key={i} style={{ aspectRatio: '1', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.78)' }}>
                        <img
                          src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${photo}`}
                          alt={`Event photo ${i + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                          onMouseEnter={ev => ev.currentTarget.style.transform = 'scale(1.05)'}
                          onMouseLeave={ev => ev.currentTarget.style.transform = ''}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PDF Report */}
              {selectedEvent.reportPdf && (
                <div>
                  <h4 style={{ margin: '0 0 10px', fontSize: '11px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Expert Report</h4>
                  <a
                    href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${selectedEvent.reportPdf}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'rgba(239,68,68,0.1)', color: '#dc2626', borderRadius: '12px', fontWeight: 700, fontSize: '14px', border: '1px solid rgba(239,68,68,0.2)', textDecoration: 'none', transition: 'background 0.15s' }}
                    onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
                    onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                  >
                    <span className="material-symbols-outlined">picture_as_pdf</span>
                    View Uploaded PDF Report
                  </a>
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.78)', display: 'flex', justifyContent: 'flex-end', flexShrink: 0, background: 'rgba(255,255,255,0.4)', borderRadius: '0 0 18px 18px' }}>
              <button
                onClick={() => setSelectedEvent(null)}
                style={{ ...btnGlass, padding: '10px 22px' }}
                onMouseEnter={ev => { ev.currentTarget.style.transform='translateY(-1px)'; ev.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.1)'; }}
                onMouseLeave={ev => { ev.currentTarget.style.transform=''; ev.currentTarget.style.boxShadow=''; }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
