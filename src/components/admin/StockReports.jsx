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

const btnStyle = {color: '#ffffff'};

export default function StockReports() {
  const [filters, setFilters] = useState({
    district: '',
    brc: '',
    status: '',
    category: '',
    month: MONTHS[currentMonthIndex]
  });
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [brcs, setBrcs] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [expandedGroups, setExpandedGroups] = useState({});

  const toggleGroup = (label, currentState) => {
    setExpandedGroups(prev => ({
      ...prev,
      [label]: !currentState
    }));
  };

  const CATEGORIES = [
    "Adhesive and tapes", "Art and craft supplies", "Audio and Visual equipment",
    "Audio and Visual tools", "Batteries and accessaries", "Cables and Connectors",
    "Chem", "Cleaning Supplies", "Cutting and shaping tools", "Development Boards",
    "Digital fabrication", "Electronic components", "Electronic modules",
    "Essentials", "Fasteners", "Hand tools", "LED bulb kit", "Lab apparatus",
    "Laboratory instrument", "Motors and wheels", "Plumbing Kit",
    "Prototyping materials", "Safety items", "Sensor modules", "Sewing kit",
    "Soldering kit", "Tools"
  ];

  useEffect(() => {
    api.get('/brcs').then(res => {
      setBrcs(res.data);
      const uniqueDistricts = [...new Set(res.data.map(b => b.district))].filter(Boolean);
      setDistricts(uniqueDistricts);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    fetchReportData();
  }, [filters, sortConfig]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '')
      );
      const params = new URLSearchParams(cleanFilters);

      const response = await api.get(`/stocks?${params.toString()}&limit=100000`); 
      if (response.data?.success) {
        let fetchedData = response.data.data.stocks || [];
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
      console.error('Failed to fetch report data', err);
    } finally {
      setLoading(false);
    }
  };

  const groupedStocks = React.useMemo(() => {
    const groups = {};
    
    const relevantBrcs = brcs.filter(b => !filters.district || b.district === filters.district);
    
    let targetBrcs = relevantBrcs;
    if (filters.brc) {
      const [bCode, bDist] = filters.brc.split('|');
      targetBrcs = relevantBrcs.filter(b => b.code === bCode && b.district === bDist);
    }
    
    targetBrcs.forEach((b, idx) => {
      const key = `${b.district} ➔ ${b.location} / ${b.name}`;
      groups[key] = {
        items: [],
        orderIndex: idx
      };
    });

    if (stocks && stocks.length > 0) {
      stocks.forEach(stock => {
        const b = brcs.find(x => x.code === stock.brc && x.district === stock.district);
        const brcLabel = b ? `${b.location} / ${b.name}` : (stock.brc || 'Unknown BRC');
        const key = `${stock.district || 'Unknown District'} ➔ ${brcLabel}`;
        
        if (!groups[key]) {
          groups[key] = {
            items: [],
            orderIndex: 999999
          };
        }
        groups[key].items.push(stock);
      });
    }

    return Object.keys(groups)
      .sort((a, b) => groups[a].orderIndex - groups[b].orderIndex)
      .map(key => ({
        label: key,
        items: groups[key].items
      }));
  }, [stocks, brcs]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleDownload = async (format) => {
    setLoading(true);
    try {
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '')
      );
      const params = new URLSearchParams(cleanFilters);
      params.append('format', format);

      const response = await api.get(`/stocks/reports/download?${params.toString()}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `stock-report.${format}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('Download failed', err);
      alert('Failed to download report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...tableWrap, padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '20px' }}>
        <div style={{ width: 5, height: 28, borderRadius: 4, background: 'linear-gradient(180deg,#2563eb,#1d4ed8)', flexShrink: 0 }} />
        <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 26, letterSpacing: '0.07em', color: '#1e1b4b', margin: 0 }}>Stock Reports</h2>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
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
            value={filters.brc ? `${filters.brc}|${filters.district}` : ''}
            onChange={(e) => {
              const selectedValue = e.target.value;
              if (selectedValue) {
                const [selectedBrcCode, selectedDistrict] = selectedValue.split('|');
                setFilters({ ...filters, brc: selectedBrcCode, district: selectedDistrict || filters.district });
              } else {
                setFilters({ ...filters, brc: '' });
              }
            }}
          >
            <option value="">All BRCs</option>
            {brcs
              .filter(b => !filters.district || b.district === filters.district)
              .map((b, idx) => <option key={`${b.code}-${b.district}-${idx}`} value={`${b.code}|${b.district}`}>{b.location}/{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-indigo-950 mb-1">Month</label>
          <select 
            style={inputStyle}
            value={filters.month}
            onChange={(e) => setFilters({...filters, month: e.target.value})}
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={m} disabled={idx > currentMonthIndex}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-indigo-950 mb-1">Category</label>
          <select 
            style={inputStyle}
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-indigo-950 mb-1">Status</label>
          <select 
            style={inputStyle}
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
          >
            <option value="">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="USED">Used</option>
            <option value="DAMAGED">Damaged</option>
            <option value="CONSUMED">Consumed</option>
          </select>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => handleDownload('csv')}
          disabled={loading}
          className="px-5 py-2 font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center shadow-sm"
          style={btnStyle}
        >
          {loading ? 'Processing...' : 'Filter-Download (CSV)'}
        </button>
        <button 
          onClick={() => handleDownload('pdf')}
          disabled={loading}
          className="px-5 py-2 font-bold hover:bg-white/60 disabled:opacity-50 flex items-center bg-white/40 text-indigo-950 border border-white/60 shadow-sm rounded-xl transition-all"
        >
          {loading ? 'Processing...' : 'Download PDF'}
        </button>
      </div>

      <div style={tableWrap}>
        <div className="overflow-x-auto max-h-[600px]">
          <table className="min-w-full text-left">
            <thead style={{ background: 'rgba(99,102,241,0.08)', position: 'sticky', top: 0, zIndex: 10 }}>
              <tr>
                {['itemName', 'category', 'status', 'uniqueId', 'newQty', 'availableQty', 'district', 'brc', 'remarks'].map((col) => (
                  <th 
                    key={col}
                    onClick={() => handleSort(col)}
                    className="" style={{ padding: '16px 24px',  }}
                  >
                    {col.replace(/([A-Z])/g, ' $1').trim()}
                    {sortConfig.key === col && (sortConfig.direction === 'asc' ? ' ↑' : ' ↓')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filters.month && MONTHS.indexOf(filters.month) < 5 ? (
                <tr><td colSpan="9" className="text-center py-8 text-red-500 font-bold" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>Stock not entered for this month.</td></tr>
              ) : loading && stocks.length === 0 ? (
                <tr><td colSpan="9" className="text-center py-8 text-indigo-950/60 font-semibold" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>Loading report data...</td></tr>
              ) : stocks.length === 0 ? (
                <tr><td colSpan="9" className="text-center py-8 text-indigo-950/60 font-semibold" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>No stock found matching filters.</td></tr>
              ) : (
                groupedStocks.map((group) => {
                  const defaultExpanded = groupedStocks.length === 1;
                  const isExpanded = expandedGroups[group.label] !== undefined 
                    ? expandedGroups[group.label] 
                    : defaultExpanded;

                  return (
                  <React.Fragment key={group.label}>
                    <tr>
                      <td 
                        colSpan="9" 
                        onClick={() => toggleGroup(group.label, isExpanded)}
                        className="cursor-pointer font-bold text-indigo-950 py-4 px-6 text-sm transition-colors hover:bg-white/40"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.3)' }}
                      >
                        <div className="flex items-center justify-between">
                          <span>📍 {group.label} <span className="text-xs font-semibold text-indigo-950/60 ml-2">({group.items.length} items)</span></span>
                          <svg className={`w-5 h-5 text-indigo-950/60 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && group.items.length === 0 && (
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                        <td colSpan="9" className="" style={{ padding: '16px 24px' }}>No stock data assigned to this BRC.</td>
                      </tr>
                    )}
                    {isExpanded && group.items.map((stock) => (
                      <tr key={stock.id} className="hover:bg-white/40 transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.6)' }}>
                        <td className="" style={{ padding: '16px 24px' }}title={stock.itemName}>{stock.itemName}</td>
                        <td className="" style={{ padding: '16px 24px' }}title={stock.category}>{stock.category}</td>
                        <td className="" style={{ padding: '16px 24px' }}>
                          <span className={`px-2 inline-flex text-xs leading-5 font-bold rounded-full ${
                            stock.status === 'ACTIVE' || stock.status === 'AVAILABLE' ? 'bg-green-100/80 text-green-800' :
                            stock.status === 'DAMAGED' || stock.status === 'DEFECTIVE' ? 'bg-red-100/80 text-red-800' :
                            stock.status === 'USED' ? 'bg-blue-100/80 text-blue-800' :
                            stock.status === 'CONSUMED' ? 'bg-orange-100/80 text-orange-800' :
                            'bg-indigo-100/80 text-indigo-800'
                          }`}>
                            {stock.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="" style={{ padding: '16px 24px' }}>{stock.uniqueId || stock.serialNumber || 'N/A'}</td>
                        <td className="" style={{ padding: '16px 24px' }}>{stock.newQty ?? stock.quantity}</td>
                        <td className="" style={{ padding: '16px 24px' }}>{stock.availableQty !== undefined ? stock.availableQty : (stock.newQty ?? stock.quantity)}</td>
                        <td className="" style={{ padding: '16px 24px' }}>{stock.district || 'NA'}</td>
                        <td className="" style={{ padding: '16px 24px' }}>{stock.brc || 'NA'}</td>
                        <td className="" style={{ padding: '16px 24px' }}title={stock.remarks}>{stock.remarks || '-'}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                )})
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-indigo-950/60 font-semibold mt-4">
        * Note: "Download PDF" currently downloads the raw JSON response as the PDF generator is not fully integrated yet.
      </p>
    </div>
  );
}
