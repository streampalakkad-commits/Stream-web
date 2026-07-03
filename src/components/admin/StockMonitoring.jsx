import React, { useState, useEffect } from 'react';
import api from '../../lib/api';

const inputStyle = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.4) 100%)',
  backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8), 0 2px 8px rgba(31,38,135,0.04)',
  borderRadius: '12px', padding: '10px 16px', fontSize: '14px', color: '#1e1b4b', outline: 'none',
  minWidth: '140px'
};

const tableWrap = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 100%)',
  backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 8px 32px 0 rgba(31,38,135,0.07), inset 0 1px 2px rgba(255,255,255,0.9)',
  borderRadius: '18px', overflow: 'hidden'
};

export default function StockMonitoring() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', status: '', district: '', brc: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [brcs, setBrcs] = useState([]);
  const [districts, setDistricts] = useState([]);

  useEffect(() => {
    api.get('/brcs').then(res => {
      setBrcs(res.data);
      const uniqueDistricts = [...new Set(res.data.map(b => b.district))].filter(Boolean);
      setDistricts(uniqueDistricts);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    fetchStocks();
  }, [filters, sortConfig]);

  const fetchStocks = async () => {
    // No restriction on district or brc anymore

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('limit', '100000'); // Fetch enough stocks so changes aren't paginated out
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.district) params.append('district', filters.district);
      if (filters.brc) params.append('brc', filters.brc);
      
      const response = await api.get(`/stocks?${params.toString()}`);
      if (response.data?.success) {
        let fetchedData = response.data.data.stocks || [];
        
        fetchedData = fetchedData.filter(stock => {
          const original = Number(stock.newQty ?? stock.quantity ?? 0);
          const current = stock.availableQty !== undefined ? Number(stock.availableQty) : original;
          
          // Consider "newly added" if created within the last 24 hours
          const isRecentlyAdded = (new Date() - new Date(stock.createdAt)) < 24 * 60 * 60 * 1000;
          
          return (
            isRecentlyAdded ||
            Number(stock.damagedQty || 0) > 0 || 
            Number(stock.usedQty || 0) > 0 || 
            Number(stock.consumedQty || 0) > 0 ||
            (stock.status && stock.status !== 'ACTIVE') ||
            current !== original
          );
        });

        // Sorting logic client-side for simplicity in demo
        if (sortConfig.key) {
          fetchedData.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
          });
        }
        
        setStocks(fetchedData);
      }
    } catch (err) {
      console.error('Failed to fetch stocks', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 5, height: 28, borderRadius: 4, background: 'linear-gradient(180deg,#2563eb,#1d4ed8)', flexShrink: 0 }} />
          <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 26, letterSpacing: '0.07em', color: '#1e1b4b', margin: 0 }}>Hub Stocks Monitoring</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search Item or Serial..."
            style={inputStyle}
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            style={inputStyle}
            value={filters.district}
            onChange={(e) => setFilters({ ...filters, district: e.target.value, brc: '' })}
          >
            <option value="">All Districts</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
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
            <option value="">All BRCs</option>
            {brcs
              .filter(b => !filters.district || b.district === filters.district)
              .map(b => <option key={b.code} value={b.code}>{b.location}/{b.name}</option>)}
          </select>
          <select 
            style={inputStyle}
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="AVAILABLE">Available</option>
            <option value="DAMAGED">Damaged</option>
            <option value="USED">Used</option>
            <option value="CONSUMED">Consumed</option>
          </select>
        </div>
      </div>

      <div style={tableWrap}>
        <div className="overflow-x-auto">
          <table className="min-w-full" style={{ borderCollapse: 'collapse' }}>
            <thead style={{ background: 'rgba(99,102,241,0.08)' }}>
              <tr>
                {['itemName', 'category', 'uniqueId', 'availableQty', 'damagedQty', 'usedQty', 'consumedQty', 'district', 'brc', 'status'].map((col) => (
                  <th 
                    key={col}
                    onClick={() => handleSort(col)}
                    className="" style={{ padding: '16px 24px',  }}
                  >
                    {col === 'brc' ? 'BRC / School Name' : col.replace(/([A-Z])/g, ' $1').trim()}
                    {sortConfig.key === col && (sortConfig.direction === 'asc' ? ' ↑' : ' ↓')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="10" className="text-center py-12 text-indigo-700/60 font-medium">Loading stocks...</td></tr>
              ) : stocks.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-12 text-indigo-700/60 font-medium">
                    No stock found matching filters.
                  </td>
                </tr>
              ) : (
                stocks.map((stock) => (
                  <tr key={stock.id} className="hover:bg-white/40 transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.itemName}</td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.category}</td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.uniqueId || stock.serialNumber || 'N/A'}</td>
                    <td className="" style={{ padding: '16px 24px' }}>
                      <span className="font-bold text-indigo-950 text-base">{stock.availableQty !== undefined ? stock.availableQty : (stock.newQty ?? stock.quantity)}</span>
                      <span className="text-indigo-400 text-xs ml-1 font-semibold">/ {stock.newQty ?? stock.quantity ?? 0}</span>
                    </td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.damagedQty || 0}</td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.usedQty || 0}</td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.consumedQty || 0}</td>
                    <td className="" style={{ padding: '16px 24px' }}>{stock.district || 'NA'}</td>
                    <td className="" style={{ padding: '16px 24px' }}>
                      {(() => {
                        if (!stock.brc) return 'NA';
                        const found = brcs.find(b => b.code === stock.brc);
                        return found ? `${found.location}/${found.name}` : stock.brc;
                      })()}
                    </td>
                    <td className="" style={{ padding: '16px 24px' }}>
                      <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-xl border ${
                        stock.status === 'ACTIVE' || stock.status === 'AVAILABLE' ? 'bg-green-500/10 text-green-700 border-green-500/20' :
                        stock.status === 'DAMAGED' || stock.status === 'DEFECTIVE' ? 'bg-red-500/10 text-red-700 border-red-500/20' :
                        stock.status === 'USED' ? 'bg-blue-500/10 text-blue-700 border-blue-500/20' :
                        stock.status === 'CONSUMED' ? 'bg-orange-500/10 text-orange-700 border-orange-500/20' :
                        'bg-slate-500/10 text-slate-700 border-slate-500/20'
                      }`}>
                        {stock.status || 'ACTIVE'}
                      </span>
                    </td>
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
