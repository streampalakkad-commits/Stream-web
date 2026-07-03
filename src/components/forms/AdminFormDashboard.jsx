import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import FormBuilder from './FormBuilder';
import FormAnalytics from './FormAnalytics';

export default function AdminFormDashboard({ onClose }) {
  const [view, setView] = useState('list'); // 'list', 'builder', 'analytics'
  const [templates, setTemplates] = useState([]);
  const [forms, setForms] = useState([]);
  const [experts, setExperts] = useState([]);
  const [brcs, setBrcs] = useState([]);
  const [currentForm, setCurrentForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [isTemplate, setIsTemplate] = useState(false);
  
  // Assign modal state
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedFormToAssign, setSelectedFormToAssign] = useState(null);
  const [assignMode, setAssignMode] = useState('SPECIFIC');
  const [assignDistrict, setAssignDistrict] = useState('');
  const [assignBrcs, setAssignBrcs] = useState([]);
  
  const uniqueDistricts = [...new Set(brcs.map(b => b.district))].filter(Boolean);
  
  // Filter state
  const [brcFilter, setBrcFilter] = useState('');
  const [expertFilter, setExpertFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, [view]);

  const fetchData = () => {
    api.get('/forms/templates').then(res => setTemplates(res.data)).catch(console.error);
    api.get('/forms').then(res => setForms(res.data)).catch(console.error);
    api.get('/admin/users/experts').then(res => setExperts(res.data)).catch(console.error);
    api.get('/brcs').then(res => setBrcs(res.data)).catch(console.error);
  };

  const handleCreateTemplate = () => {
    setIsTemplate(true);
    setCurrentForm({ title: 'New Template', description: '', fields: [] });
    setView('builder');
  };

  const handleCreateForm = (template = null) => {
    setIsTemplate(false);
    setCurrentForm(template ? { ...template, id: undefined, title: `Copy of ${template.title}` } : { title: 'New Form', description: '', fields: [] });
    setView('builder');
  };

  const handleSaveForm = async (formData) => {
    try {
      if (isTemplate) {
        await api.post('/forms/templates', formData);
      } else {
        if (formData.id) {
          await api.put(`/forms/${formData.id}`, formData);
        } else {
          await api.post('/forms', formData);
        }
      }
      setView('list');
    } catch (err) {
      console.error('Failed to save', err);
    }
  };

  const copyLink = (formId) => {
    const link = `${window.location.origin}/f/${formId}`;
    navigator.clipboard.writeText(link);
    alert('Form link copied to clipboard!');
  };

  const handleViewAnalytics = async (form) => {
    try {
      const res = await api.get(`/forms/${form.id}/responses`);
      setResponses(res.data);
      setCurrentForm(form);
      setView('analytics');
    } catch (err) {
      console.error(err);
    }
  };

  const togglePublish = async (form) => {
    try {
      await api.put(`/forms/${form.id}`, { published: !form.published });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteForm = async (form) => {
    if (window.confirm(`Are you sure you want to delete "${form.title}"? This cannot be undone.`)) {
      try {
        await api.delete(`/forms/${form.id}`);
        fetchData();
      } catch (err) {
        console.error('Failed to delete form', err);
      }
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      const currentAssigned = selectedFormToAssign.assignedTo || [];
      let codesToAdd = [];
      
      if (assignMode === 'ALL') {
        codesToAdd = brcs.map(b => b.code);
      } else if (assignMode === 'DISTRICT') {
        codesToAdd = brcs.filter(b => b.district === assignDistrict).map(b => b.code);
      } else {
        codesToAdd = assignBrcs;
      }
      
      const newAssignedTo = [...new Set([...currentAssigned, ...codesToAdd])];
      
      await api.put(`/forms/${selectedFormToAssign.id}`, { assignedTo: newAssignedTo });
      
      setShowAssignModal(false);
      setAssignBrcs([]);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const modalBackdropStyle = { background: 'rgba(30, 27, 75, 0.28)', backdropFilter: 'blur(12px)' };
  const glassPanelStyle = { background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.3) 100%)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.85)', boxShadow: '0 12px 40px rgba(31,38,135,0.1), inset 0 1px 2px rgba(255,255,255,0.9)', borderRadius: '24px' };
  const innerGlassStyle = { background: 'rgba(255,255,255,0.4)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)' };
  const primaryBtnStyle = { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' };
  const secondaryBtnStyle = { background: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.5)', color: '#1e293b' };
  const headingStyle = { color: '#1e1b4b' };
  const bodyStyle = { color: '#1e293b' };
  const mutedStyle = { color: '#475569' };

  if (view === 'builder') {
    return createPortal(
      <div className="fixed inset-0 z-[9999] overflow-y-auto animate-fade-in" style={modalBackdropStyle}>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <FormBuilder initialData={currentForm} onSave={handleSaveForm} onCancel={() => setView('list')} isTemplate={isTemplate} />
        </div>
      </div>,
      document.body
    );
  }

  if (view === 'analytics') {
    return createPortal(
      <div className="fixed inset-0 z-[9999] overflow-y-auto animate-fade-in" style={modalBackdropStyle}>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <FormAnalytics form={currentForm} responses={responses} onBack={() => setView('list')} />
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 animate-fade-in" style={modalBackdropStyle}>
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="relative w-full max-w-7xl overflow-hidden flex flex-col max-h-[90vh]" style={glassPanelStyle}>
        
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.5)' }}>
          <div>
            <h2 className="text-3xl font-bold font-hanken" style={headingStyle}>Observation Forms Management</h2>
            <p className="text-sm mt-1" style={mutedStyle}>Create templates, assign forms to BRCs, and view analytics.</p>
          </div>
          <button onClick={onClose} className="hover:opacity-80 transition-opacity p-2 rounded-full" style={secondaryBtnStyle}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Action Bar */}
        <div className="px-8 py-4 flex justify-end gap-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.5)' }}>
          <button onClick={handleCreateTemplate} className="px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm hover:shadow" style={secondaryBtnStyle}>
            + New Template
          </button>
          <button onClick={() => handleCreateForm()} className="px-6 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90 transition-opacity" style={primaryBtnStyle}>
            + Blank Form
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-grow" style={{ background: 'rgba(255,255,255,0.1)' }}>

      {/* Templates Section */}
      <section>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={headingStyle}>
          <span className="material-symbols-outlined" style={{ color: '#6366f1' }}>auto_awesome_mosaic</span>
          Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {templates.map(tpl => (
            <div key={tpl.id} className="p-6 transition-all flex flex-col h-48 shadow-sm hover:shadow-md" style={innerGlassStyle}>
              <h4 className="font-bold text-lg mb-1 truncate" style={headingStyle}>{tpl.title}</h4>
              <p className="text-sm line-clamp-2 mb-4" style={mutedStyle}>{tpl.description || 'No description'}</p>
              <div className="mt-auto pt-4 flex justify-between items-center" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                <span className="text-xs font-bold" style={mutedStyle}>{tpl.fields.length} questions</span>
                <button onClick={() => handleCreateForm(tpl)} className="text-sm font-bold hover:underline" style={{ color: '#6366f1' }}>
                  Use Template
                </button>
              </div>
            </div>
          ))}
          {templates.length === 0 && <p className="italic text-sm" style={mutedStyle}>No templates created yet.</p>}
        </div>
      </section>

      {/* Active Forms Section */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 mt-12 gap-4">
          <h3 className="text-xl font-bold flex items-center gap-2 shrink-0" style={headingStyle}>
            <span className="material-symbols-outlined" style={{ color: '#6366f1' }}>description</span>
            Active Forms
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <select 
              value={expertFilter} 
              onChange={(e) => setExpertFilter(e.target.value)}
              className="px-4 py-2 text-sm outline-none shadow-sm min-w-[200px]"
              style={{ ...innerGlassStyle, color: '#1e293b' }}
            >
              <option value="">All Experts</option>
              {experts.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select 
              value={brcFilter} 
              onChange={(e) => setBrcFilter(e.target.value)}
              className="px-4 py-2 text-sm outline-none shadow-sm min-w-[200px]"
              style={{ ...innerGlassStyle, color: '#1e293b' }}
            >
              <option value="">All BRCs</option>
              {brcs.map(b => <option key={b.code} value={b.code}>{b.location}/{b.name}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-hidden" style={innerGlassStyle}>
          <table className="w-full text-left">
            <thead>
              <tr className="text-sm" style={{ borderBottom: '1px solid rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.2)' }}>
                <th className="p-4 font-bold" style={mutedStyle}>Form Title</th>
                <th className="p-4 font-bold" style={mutedStyle}>Author</th>
                <th className="p-4 font-bold" style={mutedStyle}>Status</th>
                <th className="p-4 font-bold text-right" style={mutedStyle}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ divideColor: 'rgba(255,255,255,0.2)' }}>
              {forms.filter(f => {
                const matchesBrc = !brcFilter || (f.assignedTo && f.assignedTo.includes(brcFilter));
                const matchesExpert = !expertFilter || f.createdBy === expertFilter;
                return matchesBrc && matchesExpert;
              }).map(form => {
                const author = form.createdBy === 'unknown' ? 'Admin' : (experts.find(e => e.id === form.createdBy)?.name || form.createdBy);
                return (
                  <tr key={form.id} className="transition-colors hover:bg-white/10">
                    <td className="p-4 font-bold" style={bodyStyle}>{form.title}</td>
                    <td className="p-4 text-sm" style={mutedStyle}>{author}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => togglePublish(form)} 
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none`}
                          style={{ backgroundColor: form.published ? '#10b981' : 'rgba(255,255,255,0.4)' }}
                        >
                          <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${form.published ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                        <span className="text-xs font-bold" style={{ color: form.published ? '#047857' : '#475569' }}>
                          {form.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 flex gap-2 justify-end">
                      {form.published && (
                        <>
                          <button onClick={() => window.open(`/f/${form.id}`, '_blank')} className="p-2 hover:bg-white/30 rounded-full transition-colors" title="Open Form" style={{ color: '#6366f1' }}>
                            <span className="material-symbols-outlined text-sm">open_in_new</span>
                          </button>
                          <button onClick={() => copyLink(form.id)} className="p-2 hover:bg-white/30 rounded-full transition-colors" title="Copy Link" style={{ color: '#6366f1' }}>
                            <span className="material-symbols-outlined text-sm">link</span>
                          </button>
                        </>
                      )}
                      <button onClick={() => handleViewAnalytics(form)} className="p-2 hover:bg-white/30 rounded-full transition-colors" title="Analytics" style={{ color: '#6366f1' }}>
                        <span className="material-symbols-outlined text-sm">analytics</span>
                      </button>
                      <button onClick={() => { setSelectedFormToAssign(form); setShowAssignModal(true); }} className="p-2 hover:bg-white/30 rounded-full transition-colors" title="Assign to BRC" style={{ color: '#475569' }}>
                        <span className="material-symbols-outlined text-sm">domain_add</span>
                      </button>
                      <button onClick={() => handleDeleteForm(form)} className="p-2 hover:bg-red-500/20 rounded-full transition-colors" title="Delete Form" style={{ color: '#ef4444' }}>
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {forms.filter(f => !brcFilter || (f.assignedTo && f.assignedTo.includes(brcFilter))).length === 0 && (
                <tr><td colSpan="4" className="p-8 text-center italic" style={mutedStyle}>No active forms found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

        </div>
        
        {/* Assign Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" style={{ background: 'rgba(30, 27, 75, 0.4)', backdropFilter: 'blur(8px)' }}>
            <div className="p-8 max-w-md w-full shadow-2xl" style={glassPanelStyle}>
              <h3 className="text-2xl font-bold mb-2" style={headingStyle}>Assign Form</h3>
              <p className="mb-6 text-sm" style={mutedStyle}>Select target BRCs for "{selectedFormToAssign?.title}".</p>
              <form onSubmit={handleAssignSubmit} className="space-y-4">
                
                <div className="flex gap-4 mb-4">
                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer" style={bodyStyle}>
                    <input type="radio" checked={assignMode === 'SPECIFIC'} onChange={() => setAssignMode('SPECIFIC')} style={{ accentColor: '#6366f1' }} />
                    Specific
                  </label>
                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer" style={bodyStyle}>
                    <input type="radio" checked={assignMode === 'DISTRICT'} onChange={() => setAssignMode('DISTRICT')} style={{ accentColor: '#6366f1' }} />
                    By District
                  </label>
                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer" style={bodyStyle}>
                    <input type="radio" checked={assignMode === 'ALL'} onChange={() => setAssignMode('ALL')} style={{ accentColor: '#6366f1' }} />
                    All BRCs
                  </label>
                </div>

                {assignMode === 'SPECIFIC' && (
                  <div className="max-h-48 overflow-y-auto p-3 space-y-2" style={{ ...innerGlassStyle, border: '1px solid rgba(255,255,255,0.4)' }}>
                    {brcs.map(b => (
                      <label key={b.code} className="flex items-center gap-3 text-sm cursor-pointer hover:bg-white/20 p-2 rounded-lg transition-colors" style={bodyStyle}>
                        <input 
                          type="checkbox" 
                          style={{ accentColor: '#6366f1' }}
                          checked={assignBrcs.includes(b.code)}
                          onChange={(e) => {
                            if (e.target.checked) setAssignBrcs([...assignBrcs, b.code]);
                            else setAssignBrcs(assignBrcs.filter(code => code !== b.code));
                          }}
                        />
                        {b.location}/{b.name} ({b.code})
                      </label>
                    ))}
                    {brcs.length === 0 && <p className="text-sm italic" style={mutedStyle}>No BRCs available.</p>}
                  </div>
                )}

                {assignMode === 'DISTRICT' && (
                  <select 
                    required 
                    value={assignDistrict}
                    onChange={(e) => setAssignDistrict(e.target.value)}
                    className="w-full px-4 py-3 outline-none"
                    style={{ ...innerGlassStyle, color: '#1e293b' }}
                  >
                    <option value="">Select a District...</option>
                    {uniqueDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                )}

                {assignMode === 'ALL' && (
                  <div className="p-4 text-sm font-bold" style={{ ...innerGlassStyle, background: 'rgba(16, 185, 129, 0.2)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#047857' }}>
                    This form will be assigned to all {brcs.length} registered BRCs.
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-6">
                  <button type="button" onClick={() => setShowAssignModal(false)} className="px-6 py-2 rounded-xl font-bold hover:bg-white/20 transition-colors" style={secondaryBtnStyle}>Cancel</button>
                  <button type="submit" disabled={assignMode === 'SPECIFIC' && assignBrcs.length === 0} className="px-6 py-2 rounded-xl font-bold shadow-md hover:opacity-90 disabled:opacity-50 transition-opacity" style={primaryBtnStyle}>Assign</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
