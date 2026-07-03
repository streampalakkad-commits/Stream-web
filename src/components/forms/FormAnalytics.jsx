import React from 'react';

export default function FormAnalytics({ form, responses, onBack }) {
  if (!form || !responses) return null;

  const glassPanelStyle = { background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.3) 100%)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.85)', boxShadow: '0 12px 40px rgba(31,38,135,0.1), inset 0 1px 2px rgba(255,255,255,0.9)', borderRadius: '24px' };
  const innerGlassStyle = { background: 'rgba(255,255,255,0.4)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)' };
  const headingStyle = { color: '#1e1b4b' };
  const bodyStyle = { color: '#1e293b' };
  const mutedStyle = { color: '#475569' };

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-8 p-6" style={glassPanelStyle}>
        <button onClick={onBack} className="p-2 hover:bg-white/30 rounded-full transition-colors" style={{ color: '#1e293b' }}>
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <h1 className="text-3xl font-bold font-hanken" style={headingStyle}>{form.title} - Responses</h1>
          <p style={mutedStyle}>{responses.length} responses collected</p>
        </div>
      </div>

      {responses.length === 0 ? (
        <div className="p-12 text-center" style={glassPanelStyle}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
            <span className="material-symbols-outlined text-4xl">inbox</span>
          </div>
          <h3 className="text-xl font-bold mb-2" style={headingStyle}>Waiting for responses</h3>
          <p style={mutedStyle}>This form hasn't received any submissions yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden" style={glassPanelStyle}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.2)', borderBottom: '1px solid rgba(255,255,255,0.4)' }}>
                  <th className="p-4 font-bold text-sm whitespace-nowrap" style={mutedStyle}>Submitted At</th>
                  {form.fields.map(field => (
                    <th key={field.id} className="p-4 font-bold text-sm min-w-[200px]" style={mutedStyle}>
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ divideColor: 'rgba(255,255,255,0.3)' }}>
                {responses.map((response, idx) => (
                  <tr key={response.id || idx} className="hover:bg-white/20 transition-colors">
                    <td className="p-4 text-sm whitespace-nowrap" style={mutedStyle}>
                      {new Date(response.submittedAt).toLocaleString()}
                    </td>
                    {form.fields.map(field => {
                      const ans = response.answers[field.id];
                      let displayAns = ans;
                      if (Array.isArray(ans)) {
                        displayAns = ans.join(', ');
                      } else if (ans === undefined || ans === null) {
                        displayAns = <span className="italic opacity-50">No answer</span>;
                      }
                      return (
                        <td key={field.id} className="p-4 text-sm" style={bodyStyle}>
                          {displayAns}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
