import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';

/* ─── Shared style tokens (inline-only) ─── */
const inputStyle = {
  background: 'rgba(255,255,255,0.6)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '12px',
  padding: '12px 16px',
  color: '#1e293b',
  fontSize: '14px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s, box-shadow 0.2s'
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
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
  transition: 'transform 0.2s, box-shadow 0.2s'
};

const btnCancel = {
  background: 'rgba(255,255,255,0.5)',
  border: '1px solid rgba(255,255,255,0.8)',
  color: '#475569',
  borderRadius: '12px',
  padding: '12px 24px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'background 0.2s'
};

export default function UserCreationModal({ type, entityName, onClose }) {
  const [formData, setFormData] = useState({});
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [generatedLink, setGeneratedLink] = useState(null);

  // Auto-suggest BRC state
  const [brcSearch, setBrcSearch] = useState('');
  const [showBrcSuggestions, setShowBrcSuggestions] = useState(false);
  const brcWrapperRef = useRef(null);

  const [brcs, setBrcs] = useState([]);
  const districts = Array.from(new Set(brcs.map(b => b.district).filter(Boolean))).sort();

  useEffect(() => {
    api.get('/brcs')
      .then(res => setBrcs(res.data))
      .catch(console.error);

    if (type === 'labs') {
      api.get('/admin/users/experts')
        .then(res => setExperts(res.data))
        .catch(console.error);
    }
  }, [type]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (brcWrapperRef.current && !brcWrapperRef.current.contains(event.target)) {
        setShowBrcSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExpertSelect = (expertId) => {
    const expert = experts.find(e => e.id === expertId);
    setFormData(prev => ({
      ...prev,
      expertId,
      district: expert?.district || prev.district
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      setFeedback({ type: 'error', text: 'Passwords do not match!' });
      return;
    }

    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.post(`/admin/users/${type}`, formData);
      
      if (type === 'experts' || type === 'admins') {
        setFeedback({ type: 'success', text: `Success! An invitation email has been sent to the user.` });
        setTimeout(onClose, 2000);
      } else {
        setFeedback({ type: 'success', text: `${entityName} successfully registered!` });
        setTimeout(onClose, 1500);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Registration failed. Try again.';
      setFeedback({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(30,27,75,0.28)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }} onClick={onClose}></div>
      <div style={{ position: 'relative', background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: '22px', width: '100%', maxWidth: '640px', boxShadow: '0 24px 80px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', maxHeight: '85vh', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.5)' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '24px', color: '#1e1b4b', fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.05em' }}>
              Register {entityName}
            </h3>
            <p style={{ margin: '4px 0 0', color: '#475569', fontSize: '13px' }}>Fill in the details below to create a new record.</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
          </button>
        </div>

        <div style={{ padding: '32px', overflowY: 'auto', flexGrow: 1 }}>
          {feedback && (
            <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '14px', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', background: feedback.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)', color: feedback.type === 'error' ? '#dc2626' : '#15803d', border: `1px solid ${feedback.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}` }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                {feedback.type === 'error' ? 'error' : 'check_circle'}
              </span>
              {feedback.text}
            </div>
          )}

          {generatedLink ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', background: 'rgba(34,197,94,0.1)', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>check_circle</span>
              </div>
              <h4 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#1e1b4b' }}>Registration Successful!</h4>
              <p style={{ margin: '0 0 24px', color: '#475569', fontSize: '14px' }}>Share this unique onboarding link with the user so they can complete their setup:</p>
              
              <div style={{ display: 'flex', width: '100%', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: '12px', overflow: 'hidden' }}>
                <input 
                  type="text" 
                  readOnly 
                  value={generatedLink} 
                  style={{ flex: 1, background: 'transparent', border: 'none', padding: '12px 16px', outline: 'none', fontSize: '14px', fontWeight: 600, color: '#1e293b' }}
                />
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(generatedLink);
                    setFeedback({ type: 'success', text: 'Copied to clipboard!' });
                  }}
                  style={{ padding: '0 20px', background: 'rgba(99,102,241,0.1)', border: 'none', borderLeft: '1px solid rgba(255,255,255,0.8)', color: '#4338ca', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>content_copy</span>
                  Copy Link
                </button>
              </div>
            </div>
          ) : (
            <form id="create-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* COMMON: STREAM Hub, iLab, Creative Corner */}
              {(type === 'labs' || type === 'ilabs' || type === 'creative_corners') && (
                <>
                  <div>
                    <label style={labelStyle}>Name of {type === 'labs' ? 'Hub' : 'School'}</label>
                    <input required name="name" onChange={handleChange} type="text" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                  </div>
                  
                  {type === 'labs' && (
                    <div>
                      <label style={labelStyle}>STREAM Expert in Charge</label>
                      <select required name="expertId" onChange={(e) => handleExpertSelect(e.target.value)} style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'}>
                        <option value="">Select an Expert...</option>
                        {experts.map(ex => <option key={ex.id} value={ex.id}>{ex.name} ({ex.district})</option>)}
                      </select>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label style={labelStyle}>District</label>
                      <select required name="district" value={formData.district || ''} onChange={handleChange} style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'}>
                        <option value="">Select District</option>
                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Location</label>
                      <input required name="location" onChange={handleChange} type="text" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.6)' }}>
                    <div>
                      <label style={labelStyle}>Password</label>
                      <input required name="password" onChange={handleChange} type="password" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                    </div>
                    <div>
                      <label style={labelStyle}>Confirm Password</label>
                      <input required name="confirmPassword" onChange={handleChange} type="password" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                    </div>
                  </div>
                </>
              )}

              {/* STREAM EXPERT / SYSTEM ADMIN */}
              {(type === 'experts' || type === 'admins') && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label style={labelStyle}>Full Name</label>
                      <input required name="name" onChange={handleChange} type="text" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                    </div>
                    <div>
                      <label style={labelStyle}>Email Address</label>
                      <input required name="email" onChange={handleChange} type="email" style={inputStyle} onFocus={e=>e.target.style.borderColor='rgba(99,102,241,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.78)'} />
                    </div>
                  </div>
                  
                  <div style={{ background: 'rgba(99,102,241,0.08)', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start', border: '1px solid rgba(99,102,241,0.15)', marginTop: '8px' }}>
                    <span className="material-symbols-outlined" style={{ color: '#4338ca', fontSize: '20px' }}>info</span>
                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                      When you click Register, a unique onboarding link will be generated. The {type === 'experts' ? 'expert' : 'administrator'} will use this link to complete their profile and activate their account.
                    </p>
                  </div>
                </>
              )}
            </form>
          )}
        </div>

        <div style={{ padding: '20px 32px', background: 'rgba(255,255,255,0.5)', borderTop: '1px solid rgba(255,255,255,0.6)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button onClick={onClose} style={btnCancel} onMouseEnter={e=>e.target.style.background='rgba(255,255,255,0.8)'} onMouseLeave={e=>e.target.style.background='rgba(255,255,255,0.5)'}>
            {generatedLink ? 'Done' : 'Cancel'}
          </button>
          {!generatedLink && (
            <button form="create-form" type="submit" disabled={loading} style={{ ...btnPrimary, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }} onMouseEnter={e=>{if(!loading){e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(99,102,241,0.4)'}}} onMouseLeave={e=>{if(!loading){e.target.style.transform='';e.target.style.boxShadow='0 4px 16px rgba(99,102,241,0.3)'}}}>
              {loading ? 'Processing...' : 'Register'}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

