import React, { useState } from 'react';

const FIELD_TYPES = [
  { id: 'short_text', label: 'Short Text', icon: 'short_text' },
  { id: 'long_text', label: 'Paragraph', icon: 'notes' },
  { id: 'multiple_choice', label: 'Multiple Choice', icon: 'radio_button_checked' },
  { id: 'checkboxes', label: 'Checkboxes', icon: 'check_box' },
];

export default function FormBuilder({ initialData, onSave, onCancel, isSaving, isTemplate }) {
  const [form, setForm] = useState(initialData || {
    title: 'Untitled Form',
    description: '',
    fields: [],
    editMode: 'FULL_EDIT'
  });

  const isHeadlineEditOnly = !isTemplate && form.editMode === 'HEADLINE_EDIT';

  const addField = (type) => {
    setForm(prev => ({
      ...prev,
      fields: [
        ...prev.fields,
        {
          id: Math.random().toString(36).substr(2, 9),
          type,
          label: 'Untitled Question',
          required: false,
          options: (type === 'multiple_choice' || type === 'checkboxes') ? ['Option 1'] : []
        }
      ]
    }));
  };

  const updateField = (id, updates) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.map(f => f.id === id ? { ...f, ...updates } : f)
    }));
  };

  const removeField = (id) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.filter(f => f.id !== id)
    }));
  };

  const updateOption = (fieldId, optionIndex, value) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.map(f => {
        if (f.id === fieldId) {
          const newOptions = [...f.options];
          newOptions[optionIndex] = value;
          return { ...f, options: newOptions };
        }
        return f;
      })
    }));
  };

  const addOption = (fieldId) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.map(f => {
        if (f.id === fieldId) {
          return { ...f, options: [...f.options, `Option ${f.options.length + 1}`] };
        }
        return f;
      })
    }));
  };

  const removeOption = (fieldId, optionIndex) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.map(f => {
        if (f.id === fieldId) {
          const newOptions = f.options.filter((_, i) => i !== optionIndex);
          return { ...f, options: newOptions };
        }
        return f;
      })
    }));
  };

  const glassPanelStyle = { background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.3) 100%)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.85)', boxShadow: '0 12px 40px rgba(31,38,135,0.1), inset 0 1px 2px rgba(255,255,255,0.9)', borderRadius: '24px' };
  const innerGlassStyle = { background: 'rgba(255,255,255,0.4)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)' };
  const primaryBtnStyle = { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' };
  const secondaryBtnStyle = { background: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.5)', color: '#1e293b' };
  const headingStyle = { color: '#1e1b4b' };
  const bodyStyle = { color: '#1e293b' };
  const mutedStyle = { color: '#475569' };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {isTemplate && (
        <div className="p-6 shadow-sm mb-6" style={glassPanelStyle}>
          <h3 className="text-lg font-bold mb-2" style={headingStyle}>Template Settings</h3>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium" style={mutedStyle}>Expert Editing Permission</label>
            <select 
              value={form.editMode || 'FULL_EDIT'} 
              onChange={e => setForm({...form, editMode: e.target.value})}
              className="px-4 py-3 outline-none font-bold transition-colors"
              style={{ ...innerGlassStyle, color: '#1e293b' }}
            >
              <option value="FULL_EDIT">Full Edit (Experts can add/remove questions)</option>
              <option value="HEADLINE_EDIT">Headline Edit Only (Questions are locked)</option>
            </select>
            <p className="text-xs mt-1" style={mutedStyle}>
              {form.editMode === 'HEADLINE_EDIT' 
                ? "Experts will only be able to change the form title and description." 
                : "Experts will have full control to modify this template."}
            </p>
          </div>
        </div>
      )}

      {/* Header section */}
      <div className="p-6 shadow-sm" style={{ ...glassPanelStyle, borderTop: '8px solid #6366f1' }}>
        <input 
          type="text" 
          value={form.title} 
          onChange={e => setForm({...form, title: e.target.value})}
          className="text-4xl font-bold w-full outline-none mb-4 pb-1 bg-transparent"
          placeholder="Form Title"
          style={{ ...headingStyle, borderBottom: '2px solid transparent' }}
          onFocus={e => e.target.style.borderBottom = '2px solid #6366f1'}
          onBlur={e => e.target.style.borderBottom = '2px solid transparent'}
        />
        <textarea 
          value={form.description} 
          onChange={e => setForm({...form, description: e.target.value})}
          className="w-full outline-none resize-none pb-1 bg-transparent"
          placeholder="Form description"
          rows={2}
          style={{ ...mutedStyle, borderBottom: '2px solid transparent' }}
          onFocus={e => e.target.style.borderBottom = '2px solid #6366f1'}
          onBlur={e => e.target.style.borderBottom = '2px solid transparent'}
        />
      </div>

      {/* Fields */}
      {form.fields.map((field, index) => (
        <div key={field.id} className={`p-6 shadow-sm transition-all group ${isHeadlineEditOnly ? 'opacity-80' : 'hover:shadow-md'}`} style={glassPanelStyle}>
          <div className="flex gap-4 mb-4 items-start">
            <input 
              type="text" 
              value={field.label}
              readOnly={isHeadlineEditOnly}
              onChange={e => updateField(field.id, { label: e.target.value })}
              className={`flex-1 px-4 py-3 outline-none font-medium text-lg ${isHeadlineEditOnly ? 'cursor-default' : ''}`}
              placeholder="Question"
              style={{ ...innerGlassStyle, color: '#1e293b' }}
            />
            <select 
              value={field.type}
              disabled={isHeadlineEditOnly}
              onChange={e => {
                const newType = e.target.value;
                const needsOptions = newType === 'multiple_choice' || newType === 'checkboxes';
                updateField(field.id, { 
                  type: newType,
                  options: needsOptions && (!field.options || field.options.length === 0) ? ['Option 1'] : field.options 
                });
              }}
              className={`px-4 py-3 outline-none font-bold ${isHeadlineEditOnly ? 'appearance-none cursor-default opacity-70' : ''}`}
              style={{ ...innerGlassStyle, color: '#1e293b' }}
            >
              {FIELD_TYPES.map(ft => (
                <option key={ft.id} value={ft.id}>{ft.label}</option>
              ))}
            </select>
          </div>

          <div className="pl-2">
            {field.type === 'short_text' && (
              <div className="pb-2 w-1/2" style={{ borderBottom: '1px solid rgba(255,255,255,0.4)', ...mutedStyle }}>Short answer text</div>
            )}
            {field.type === 'long_text' && (
              <div className="pb-2 w-full" style={{ borderBottom: '1px solid rgba(255,255,255,0.4)', ...mutedStyle }}>Long answer text</div>
            )}
            {(field.type === 'multiple_choice' || field.type === 'checkboxes') && (
              <div className="space-y-3">
                {field.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-3 group/opt">
                    <span className="material-symbols-outlined" style={{ color: 'rgba(71,85,105,0.5)' }}>
                      {field.type === 'multiple_choice' ? 'radio_button_unchecked' : 'check_box_outline_blank'}
                    </span>
                    <input 
                      type="text" 
                      value={opt}
                      readOnly={isHeadlineEditOnly}
                      onChange={e => updateOption(field.id, i, e.target.value)}
                      className={`flex-1 outline-none pb-1 bg-transparent`}
                      style={{ ...bodyStyle, borderBottom: '1px solid transparent' }}
                      onFocus={e => !isHeadlineEditOnly && (e.target.style.borderBottom = '1px solid rgba(99,102,241,0.5)')}
                      onBlur={e => e.target.style.borderBottom = '1px solid transparent'}
                    />
                    {!isHeadlineEditOnly && (
                      <button 
                        onClick={() => removeOption(field.id, i)}
                        className="opacity-0 group-hover/opt:opacity-100 p-1 hover:bg-white/20 rounded transition-all"
                        style={mutedStyle}
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    )}
                  </div>
                ))}
                {!isHeadlineEditOnly && (
                  <div className="flex items-center gap-3">
                     <span className="material-symbols-outlined" style={{ color: 'rgba(71,85,105,0.3)' }}>
                        {field.type === 'multiple_choice' ? 'radio_button_unchecked' : 'check_box_outline_blank'}
                      </span>
                      <button onClick={() => addOption(field.id)} className="font-medium hover:underline bg-transparent" style={mutedStyle}>
                        Add option
                      </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {!isHeadlineEditOnly && (
            <div className="mt-6 pt-4 flex justify-end items-center gap-4 opacity-50 group-hover:opacity-100 transition-opacity" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
              <button onClick={() => removeField(field.id)} className="p-2 hover:bg-white/20 rounded-full transition-colors" style={mutedStyle}>
                <span className="material-symbols-outlined hover:text-red-500">delete</span>
              </button>
              <div className="w-px h-6" style={{ background: 'rgba(255,255,255,0.3)' }}></div>
              <label className="flex items-center gap-2 text-sm font-bold cursor-pointer" style={mutedStyle}>
                Required
                <input 
                  type="checkbox" 
                  checked={field.required}
                  onChange={e => updateField(field.id, { required: e.target.checked })}
                  className="w-4 h-4"
                  style={{ accentColor: '#6366f1' }}
                />
              </label>
            </div>
          )}
        </div>
      ))}

      {/* Floating Add Menu */}
      {!isHeadlineEditOnly && (
        <div className="flex justify-center mt-6">
          <div className="p-2 flex gap-2" style={{ ...glassPanelStyle, borderRadius: '9999px' }}>
            {FIELD_TYPES.map(ft => (
              <button 
                key={ft.id}
                onClick={() => addField(ft.id)}
                className="p-3 hover:bg-white/30 rounded-full transition-colors group flex relative"
                title={`Add ${ft.label}`}
              >
                <span className="material-symbols-outlined group-hover:text-indigo-500" style={mutedStyle}>{ft.icon}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center p-6" style={glassPanelStyle}>
        <button onClick={onCancel} className="px-6 py-2 rounded-xl font-bold hover:bg-white/30 transition-colors" style={secondaryBtnStyle}>
          Cancel
        </button>
        <button 
          onClick={() => onSave(form)} 
          disabled={isSaving}
          className="px-8 py-3 font-bold rounded-xl shadow hover:opacity-90 disabled:opacity-50 transition-opacity"
          style={primaryBtnStyle}
        >
          {isSaving ? 'Saving...' : 'Save Form'}
        </button>
      </div>

    </div>
  );
}
