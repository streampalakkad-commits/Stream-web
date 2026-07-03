import React, { useState, useEffect } from 'react';
import api from '../../lib/api';

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const currentMonthIndex = new Date().getMonth();

const inputStyle = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.4) 100%)',
  backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8), 0 2px 8px rgba(31,38,135,0.04)',
  borderRadius: '12px', padding: '10px 16px', fontSize: '14px', color: '#1e1b4b', outline: 'none', width: '100%'
};

const tableWrap = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 100%)',
  backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 8px 32px 0 rgba(31,38,135,0.07), inset 0 1px 2px rgba(255,255,255,0.9)',
  borderRadius: '18px', overflow: 'hidden'
};

export default function StockCompare() {
  const [filters, setFilters] = useState({
    district: '',
    brc: '',
    months: [MONTHS[currentMonthIndex]]
  });
  
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] = useState([]);
  const [brcs, setBrcs] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);

  useEffect(() => {
    api.get('/brcs').then(res => {
      setBrcs(res.data);
      const uniqueDistricts = [...new Set(res.data.map(b => b.district))].filter(Boolean);
      setDistricts(uniqueDistricts);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (filters.brc && filters.months.length > 0) {
      fetchComparisonData();
    } else {
      setStocks([]);
    }
  }, [filters.brc, filters.months]);

  const fetchComparisonData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.district) params.append('district', filters.district);
      if (filters.brc) params.append('brc', filters.brc);
      if (filters.months.length > 0) params.append('months', filters.months.join(','));

      const response = await api.get(`/stocks/compare?${params.toString()}`);
      if (response.data?.success) {
        setStocks(response.data.data.stocks || []);
      }
    } catch (error) {
      console.error("Failed to fetch comparison data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMonthToggle = (m) => {
    setFilters(prev => {
      const newMonths = prev.months.includes(m)
        ? prev.months.filter(x => x !== m)
        : [...prev.months, m];
      return { ...prev, months: newMonths };
    });
  };

  return (
    <div style={{ ...tableWrap, padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '20px' }}>
        <div style={{ width: 5, height: 28, borderRadius: 4, background: 'linear-gradient(180deg,#2563eb,#1d4ed8)', flexShrink: 0 }} />
        <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 26, letterSpacing: '0.07em', color: '#1e1b4b', margin: 0 }}>Compare Stock Consumption</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-bold text-indigo-950 mb-1">District</label>
          <select 
            style={inputStyle}
            value={filters.district}
            onChange={(e) => setFilters({...filters, district: e.target.value, brc: ''})}
          >
            <option value="">All Districts</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-indigo-950 mb-1">BRC</label>
          <select 
            style={inputStyle}
            value={filters.brc}
            onChange={(e) => {
              const selectedBrcCode = e.target.value;
              if (selectedBrcCode) {
                const brcObj = brcs.find(b => b.code === selectedBrcCode);
                setFilters({ ...filters, brc: selectedBrcCode, district: brcObj ? brcObj.district : filters.district });
              } else {
                setFilters({ ...filters, brc: '' });
              }
            }}
          >
            <option value="" disabled>Select BRC</option>
            {brcs
              .filter(b => !filters.district || b.district === filters.district)
              .map(b => <option key={b.code} value={b.code}>{b.location}/{b.name}</option>)}
          </select>
        </div>

        <div className="relative">
          <label className="block text-sm font-bold text-indigo-950 mb-1">Months</label>
          <button 
            type="button"
            className="flex justify-between items-center text-left"
            style={inputStyle}
            onClick={() => setShowMonthDropdown(!showMonthDropdown)}
          >
            <span className="truncate">
              {filters.months.length === 0 ? 'Select Months' : filters.months.join(', ')}
            </span>
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </button>
          
          {showMonthDropdown && (
            <div className="absolute z-10 w-full mt-1 max-h-60 overflow-auto" style={{ ...tableWrap, borderRadius: '12px' }}>
              {MONTHS.map((m, idx) => (
                <label 
                  key={m} 
                  className={`flex items-center px-3 py-2 hover:bg-white/40 cursor-pointer font-semibold text-slate-700 ${idx > currentMonthIndex ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input 
                    type="checkbox" 
                    className="mr-2"
                    checked={filters.months.includes(m)}
                    disabled={idx > currentMonthIndex}
                    onChange={() => handleMonthToggle(m)}
                  />
                  <span className="text-sm">{m}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={tableWrap}>
        <div className="overflow-x-auto max-h-96">
          <table className="min-w-full text-left">
            <thead style={{ background: 'rgba(99,102,241,0.08)', position: 'sticky', top: 0 }}>
              <tr>
                <th className="" style={{ padding: '16px 24px',  }}>Item Name</th>
                <th className="" style={{ padding: '16px 24px',  }}>Category</th>
                {filters.months.map(m => (
                  <th key={m} className="" style={{ padding: '16px 24px',  }}>
                    {m} (Available Qty)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!filters.brc ? (
                <tr><td colSpan={2 + filters.months.length} className="text-center py-8 font-semibold text-slate-700" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>Please select a BRC to compare data.</td></tr>
              ) : filters.months.length === 0 ? (
                <tr><td colSpan={2 + filters.months.length} className="text-center py-8 font-semibold text-slate-700" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>Please select at least one month.</td></tr>
              ) : loading && stocks.length === 0 ? (
                <tr><td colSpan={2 + filters.months.length} className="text-center py-8 font-semibold text-slate-700" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>Loading comparison data...</td></tr>
              ) : stocks.length === 0 ? (
                <tr><td colSpan={2 + filters.months.length} className="text-center py-8 font-semibold text-slate-700" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>No stock found for this BRC.</td></tr>
              ) : (
                stocks.map(stock => (
                  <tr key={stock.id} className="hover:bg-white/40 transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                    <td className="" style={{ padding: '16px 24px' }}title={stock.itemName}>{stock.itemName}</td>
                    <td className="" style={{ padding: '16px 24px' }}title={stock.category}>{stock.category}</td>
                    {filters.months.map(m => {
                      const qty = stock.history && stock.history[m] !== undefined ? stock.history[m] : 'N/A';
                      return (
                        <td key={m} className="" style={{ padding: '16px 24px' }}>
                          {qty}
                        </td>
                      );
                    })}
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
