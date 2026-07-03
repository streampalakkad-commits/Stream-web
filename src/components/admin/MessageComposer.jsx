import React, { useState, useMemo, useRef, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import api from '../../lib/api';

export default function MessageComposer() {
  const [toAddresses,       setToAddresses]       = useState([]);
  const [toSearch,          setToSearch]           = useState('');
  const [scheduleDate,      setScheduleDate]       = useState('');
  const [showScheduleInput, setShowScheduleInput]  = useState(false);
  const [selectedIndex,     setSelectedIndex]      = useState(-1);
  const [messageBody,       setMessageBody]        = useState('');
  const [showSuggestions,   setShowSuggestions]    = useState(false);
  const [isSending,         setIsSending]          = useState(false);
  const [feedback,          setFeedback]           = useState(null);
  const [brcs,              setBrcs]               = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    api.get('/brcs').then(res => setBrcs(res.data)).catch(console.error);
  }, []);

  const addressOptions = useMemo(() => {
    const opts = [{ type:'global', label:'All', value:'ALL' }];
    const districts = new Set(brcs.map(b=>b.district).filter(Boolean));
    Array.from(districts).forEach(d => opts.push({ type:'district', label:`All BRCs in ${d}`, value:`DISTRICT:${d}` }));
    brcs.forEach(b => opts.push({ type:'brc', label:`${b.location}/${b.name} (${b.code})`, value:`BRC:${b.code}` }));
    return opts;
  }, [brcs]);

  const filteredOptions = useMemo(() => {
    if (!toSearch.trim()) return addressOptions;
    const q = toSearch.toLowerCase();
    return addressOptions.filter(o => o.label.toLowerCase().includes(q));
  }, [toSearch, addressOptions]);

  useEffect(() => {
    const handler = (e) => { if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setSelectedIndex(-1); }, [toSearch, filteredOptions.length]);

  const handleKeyDown = (e) => {
    if (!showSuggestions || filteredOptions.length === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(p => p < filteredOptions.length-1 ? p+1 : p); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(p => p > 0 ? p-1 : p); }
    else if (e.key === 'Enter') { e.preventDefault(); if (selectedIndex>=0) handleSelect(filteredOptions[selectedIndex]); else if (filteredOptions.length===1) handleSelect(filteredOptions[0]); }
    else if (e.key === 'Escape') setShowSuggestions(false);
  };

  const handleSelect = (opt) => {
    if (!toAddresses.find(a => a.value === opt.value)) setToAddresses([...toAddresses, opt]);
    setToSearch(''); setShowSuggestions(false);
  };

  const removeAddress = (val) => setToAddresses(toAddresses.filter(a => a.value !== val));

  const handleSend = async () => {
    if (toAddresses.length === 0 || !messageBody.trim()) {
      setFeedback({ type:'error', text:'Please fill in both recipient and message fields.' });
      return;
    }
    setIsSending(true); setFeedback(null);
    try {
      await api.post('/admin/messages', {
        to: toAddresses.map(a => a.value),
        content: messageBody,
        scheduledFor: scheduleDate || null,
      });
      setFeedback({ type:'success', text: scheduleDate ? 'Message scheduled successfully!' : 'Message broadcasted successfully!' });
      setMessageBody(''); setToAddresses([]); setScheduleDate(''); setShowScheduleInput(false);
    } catch {
      setFeedback({ type:'error', text:'Failed to send message. Please try again.' });
    } finally {
      setIsSending(false);
    }
  };

  /* ── Shared inline style tokens ── */
  const inputBase = {
    width: '100%',
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 12,
    fontSize: 13,
    color: '#374151',
    outline: 'none',
    fontFamily: "'Inter','Be Vietnam Pro',sans-serif",
    transition: 'border-color .15s, box-shadow .15s',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: '0.09em',
    marginBottom: 8,
  };

  const typeIcon = (type) => type==='global' ? 'public' : type==='district' ? 'map' : 'school';
  const typeColor = (type) => type==='global' ? '#1e1b4b' : type==='district' ? '#0ea5e9' : '#1e1b4b';
  const typeBg    = (type) => type==='global' ? 'rgba(99,102,241,0.12)' : type==='district' ? 'rgba(14,165,233,0.12)' : 'rgba(99,102,241,0.12)';

  return (
    <section style={{ display:'flex', flexDirection:'column' }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '18px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.5)',
        background: 'rgba(255,255,255,0.3)',
      }}>
        <div style={{ width:36, height:36, borderRadius:10, background:'rgba(99,102,241,0.13)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <span className="material-symbols-outlined" style={{ fontSize:19, color: '#1e1b4b', fontVariationSettings:"'FILL' 0,'wght' 300" }}>campaign</span>
        </div>
        <div>
          <h3 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:19, letterSpacing:'0.1em', color: '#1e1b4b', lineHeight:1 }}>
            Broadcast Message to BRCs
          </h3>
          <p style={{ fontSize:12, color:'#475569', marginTop:3, fontFamily:"'Inter','Be Vietnam Pro',sans-serif" }}>
            Send official announcements to districts or individual hubs
          </p>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ padding:'22px 24px', display:'flex', flexDirection:'column', gap:20 }}>

        {/* To Address */}
        <div style={{ position:'relative' }} ref={wrapperRef}>
          <label style={labelStyle}>To Address</label>

          {/* Tags */}
          {toAddresses.length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:7, marginBottom:10 }}>
              {toAddresses.map(addr => (
                <span key={addr.value} style={{
                  display:'inline-flex', alignItems:'center', gap:5,
                  background: typeBg(addr.type),
                  border: `1px solid ${typeColor(addr.type)}30`,
                  borderRadius: 20, padding:'4px 10px 4px 8px',
                  fontSize:12, fontWeight:600, color: typeColor(addr.type),
                  fontFamily:"'Inter','Be Vietnam Pro',sans-serif",
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize:13, color: typeColor(addr.type) }}>{typeIcon(addr.type)}</span>
                  {addr.label}
                  <button type="button" onClick={()=>removeAddress(addr.value)}
                    style={{ background:'none', border:'none', cursor:'pointer', padding:0, display:'flex', alignItems:'center', marginLeft:2, color: typeColor(addr.type), opacity:0.6 }}>
                    <span className="material-symbols-outlined" style={{ fontSize:13 }}>close</span>
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Search input */}
          <div style={{ position:'relative' }}>
            <span className="material-symbols-outlined" style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:16, color:'#a5b4fc', pointerEvents:'none' }}>
              search
            </span>
            <input
              type="text"
              value={toSearch}
              onChange={e=>{ setToSearch(e.target.value); setShowSuggestions(true); setFeedback(null); }}
              onFocus={()=>setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search 'All', a district, or a BRC to add…"
              style={{ ...inputBase, padding:'11px 14px 11px 38px', color:'#1e293b' }}
            />
          </div>

          {/* Autocomplete dropdown */}
          {showSuggestions && filteredOptions.length > 0 && (
            <div style={{
              position:'absolute', left:0, right:0, top:'100%', marginTop:6,
              background:'rgba(255,255,255,0.88)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)',
              border:'1px solid rgba(255,255,255,0.9)',
              borderRadius:14, boxShadow:'0 12px 40px rgba(99,102,241,0.14)',
              maxHeight:220, overflowY:'auto', zIndex:50,
            }}>
              {filteredOptions.map((opt, i) => (
                <button
                  key={i}
                  onMouseEnter={()=>setSelectedIndex(i)}
                  onClick={()=>handleSelect(opt)}
                  style={{
                    display:'flex', alignItems:'center', gap:10,
                    width:'100%', textAlign:'left', border:'none', cursor:'pointer',
                    padding:'10px 14px',
                    background: selectedIndex===i ? 'rgba(99,102,241,0.09)' : 'transparent',
                    borderBottom:'1px solid rgba(255,255,255,0.6)',
                    borderLeft: `3px solid ${selectedIndex===i ? typeColor(opt.type) : 'transparent'}`,
                    transition:'background .12s',
                    fontFamily:"'Inter','Be Vietnam Pro',sans-serif",
                  }}
                >
                  <div style={{ width:28, height:28, borderRadius:7, background:typeBg(opt.type), display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <span className="material-symbols-outlined" style={{ fontSize:14, color:typeColor(opt.type) }}>{typeIcon(opt.type)}</span>
                  </div>
                  <span style={{ fontSize:13, fontWeight:600, color:'#1e293b' }}>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message Body */}
        <div>
          <label style={labelStyle}>Message Content</label>
          <div style={{ position:'relative' }}>
            <span className="material-symbols-outlined" style={{ position:'absolute', left:13, top:14, fontSize:16, color:'#a5b4fc', pointerEvents:'none' }}>
              edit_note
            </span>
            <textarea
              value={messageBody}
              onChange={e=>{ setMessageBody(e.target.value); setFeedback(null); }}
              placeholder="Type your official broadcast message here…"
              rows={4}
              style={{
                ...inputBase,
                padding:'11px 14px 11px 38px',
                resize:'none',
                minHeight:110,
                lineHeight:1.6,
                color:'#1e293b',
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
          {/* Feedback */}
          <div style={{ flex:1 }}>
            {feedback && (
              <span style={{
                fontSize:12.5, fontWeight:600,
                color: feedback.type==='error' ? '#ef4444' : '#1e1b4b',
                display:'flex', alignItems:'center', gap:5,
                fontFamily:"'Inter','Be Vietnam Pro',sans-serif",
              }}>
                <span className="material-symbols-outlined" style={{ fontSize:15 }}>
                  {feedback.type==='error' ? 'error' : 'check_circle'}
                </span>
                {feedback.text}
              </span>
            )}
          </div>

          {/* Actions */}
          <div style={{ display:'flex', alignItems:'center', gap:10, position:'relative' }}>
            {/* Schedule picker */}
            {showScheduleInput && (
              <div style={{ position:'absolute', right:'100%', marginRight:10, zIndex:50, bottom:0 }}>
                <DatePicker
                  selected={scheduleDate}
                  onChange={date=>setScheduleDate(date)}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  timeCaption="Time"
                  dateFormat="MMM d, yyyy h:mm aa"
                  placeholderText="Pick date & time"
                  minDate={new Date()}
                  isClearable
                  className="dp-glass"
                />
              </div>
            )}

            {/* Schedule toggle */}
            <button
              type="button"
              onClick={()=>{ setShowScheduleInput(!showScheduleInput); if(showScheduleInput) setScheduleDate(''); }}
              title="Schedule Message"
              style={{
                display:'flex', alignItems:'center', justifyContent:'center', padding:'8px 16px', borderRadius:20, cursor:'pointer', gap:8,
                fontSize:14, fontWeight:700, color:(showScheduleInput||scheduleDate)?'#4f46e5':'#334155',
                background: (showScheduleInput||scheduleDate) ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.6)',
                backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
                border:'1px solid ' + ((showScheduleInput||scheduleDate) ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.75)'),
                transition:'all .15s',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize:18, color:(showScheduleInput||scheduleDate)?'#1e1b4b':'#94a3b8' }}>schedule</span>
            </button>

            {/* Send button */}
            <button
              onClick={handleSend}
              disabled={isSending}
              style={{
                padding:'10px 22px', border:'none', borderRadius:11, cursor:'pointer',
                background:'linear-gradient(135deg,#2563eb,#1d4ed8)',
                color: '#ffffff', fontSize:13, fontWeight:700,
                display:'flex', alignItems:'center', gap:7,
                boxShadow:'0 4px 16px rgba(99,102,241,0.36)',
                opacity: isSending ? 0.65 : 1,
                transition:'opacity .15s, transform .15s',
                fontFamily:"'Inter','Be Vietnam Pro',sans-serif",
              }}
              onMouseDown={e=>{ if(!isSending) e.currentTarget.style.transform='scale(0.97)'; }}
              onMouseUp={e=>e.currentTarget.style.transform='scale(1)'}
            >
              <span>{isSending ? 'Sending…' : scheduleDate ? 'Schedule' : 'Send Broadcast'}</span>
              <span className="material-symbols-outlined" style={{ fontSize:16 }}>send</span>
            </button>
          </div>
        </div>
      </div>

      {/* Datepicker glass style override */}
      <style>{`
        .dp-glass {
          background: rgba(255,255,255,0.88) !important;
          backdrop-filter: blur(16px) !important;
          border: 1px solid rgba(255,255,255,0.9) !important;
          border-radius: 12px !important;
          padding: 9px 14px !important;
          font-size: 13px !important;
          color: #374151 !important;
          outline: none !important;
          box-shadow: 0 8px 32px rgba(99,102,241,0.14) !important;
          width: 200px !important;
        }
        .react-datepicker-wrapper { display:block; }
        .react-datepicker-popper { z-index:60 !important; }
        .react-datepicker {
          background: rgba(255,255,255,0.92) !important;
          backdrop-filter: blur(20px) !important;
          border: 1px solid rgba(255,255,255,0.9) !important;
          border-radius: 16px !important;
          box-shadow: 0 16px 48px rgba(99,102,241,0.16) !important;
          font-family: 'Inter','Be Vietnam Pro',sans-serif !important;
        }
        .react-datepicker__header {
          background: rgba(99,102,241,0.08) !important;
          border-bottom: 1px solid rgba(99,102,241,0.1) !important;
          border-radius: 16px 16px 0 0 !important;
        }
        .react-datepicker__day--selected,
        .react-datepicker__day--keyboard-selected {
          background: #1e1b4b !important;
          border-radius: 8px !important;
        }
        .react-datepicker__day:hover {
          background: rgba(99,102,241,0.12) !important;
          border-radius: 8px !important;
        }
      `}</style>
    </section>
  );
}
