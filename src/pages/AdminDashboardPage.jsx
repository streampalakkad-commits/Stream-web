import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import api from '../lib/api';
import MessageComposer from '../components/admin/MessageComposer';
import UserManagementTab from '../components/admin/UserManagementTab';
import ReportsPage from './admin/ReportsPage';
import StockAdministrationPage from './admin/StockAdministrationPage';
import ProfilePage from './ProfilePage';
import BroadcastLogsTab from '../components/admin/BroadcastLogsTab';
import UserManageModal from '../components/admin/UserManageModal';
import AdminFormDashboard from '../components/forms/AdminFormDashboard';

/* ── Nav items ── */
const ADMIN_NAV = [
  { label: 'Overview',             icon: 'dashboard' },
  { label: 'User Management',      icon: 'manage_accounts' },
  { label: 'Observation Forms',    icon: 'assignment' },
  { label: 'Program Reports',      icon: 'bar_chart' },
  { label: 'Stock Administration', icon: 'inventory_2' },
  { label: 'Broadcast Logs',       icon: 'campaign' },
];

/* ── Stat card wave colours ── */
const STAT_META = [
  { iconBg:'rgba(99,102,241,0.14)',  iconColor:'#6366f1', wave1:'#a5b4fc', wave2:'#c7d2fe' },
  { iconBg:'rgba(16,185,129,0.14)',  iconColor:'#10b981', wave1:'#6ee7b7', wave2:'#a7f3d0' },
  { iconBg:'rgba(59,130,246,0.14)',  iconColor:'#3b82f6', wave1:'#93c5fd', wave2:'#bfdbfe' },
  { iconBg:'rgba(245,158,11,0.14)',  iconColor:'#f59e0b', wave1:'#fcd34d', wave2:'#fde68a' },
];

/* ── Text colours (readable on glass) ── */
const T = {
  heading:  '#1e1b4b',   // deep indigo — headings & values
  body:     '#1e293b',   // slate-800   — body text
  muted:    '#475569',   // slate-600   — secondary labels
  subtle:   '#64748b',   // slate-500   — tertiary / placeholders
  accent:   '#4338ca',   // indigo-700  — active nav
};

/* ── Shared glass helper ── */
const G = (alpha=0.5, blur=24) => ({
  background: `linear-gradient(135deg, rgba(255,255,255,${alpha + 0.15}) 0%, rgba(255,255,255,${alpha > 0.15 ? alpha - 0.15 : 0}) 100%)`,
  backdropFilter:`blur(${blur}px)`,
  WebkitBackdropFilter:`blur(${blur}px)`,
  border:'1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 8px 32px 0 rgba(31,38,135,0.07), inset 0 1px 2px rgba(255,255,255,0.9)',
});

/* ── Select base ── */
const SEL = {
  background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.4) 100%)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8), 0 2px 8px rgba(31,38,135,0.04)',
  borderRadius:10,
  fontSize:15,
  color:'#374151',
  outline:'none',
  appearance:'none',
  cursor:'pointer',
};

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [activeNav,    setActiveNav]    = useState('Overview');
  const [showFormsModal, setShowFormsModal] = useState(false);

  // Splash screen state
  const [showSplash, setShowSplash] = useState(true);
  const [splashFade, setSplashFade] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setSplashFade(true);
    }, 1800);
    const timer2 = setTimeout(() => {
      setShowSplash(false);
    }, 2400);
    return () => { clearTimeout(timer1); clearTimeout(timer2); };
  }, []);

  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedBrcCode,  setSelectedBrcCode]  = useState('');

  const [brcs,    setBrcs]    = useState([]);
  const [events,  setEvents]  = useState([]);
  const [experts, setExperts] = useState([]);

  const [selectedExpertId,    setSelectedExpertId]    = useState('');
  const [selectedExpertMonth, setSelectedExpertMonth] = useState('');
  const [showExpertManageModal, setShowExpertManageModal] = useState(false);
  const [showReportMonthModal,  setShowReportMonthModal]  = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [b, e, ex] = await Promise.all([api.get('/brcs'), api.get('/events'), api.get('/admin/users/experts')]);
        setBrcs(b.data||[]); setEvents(e.data||[]); setExperts(ex.data||[]);
      } catch(err){ console.error('Fetch error', err); }
    })();
  }, []);

  const handleExpertReportDownload = () => {
    if (!selectedExpertId) return;
    let url = `/reports/expert/${selectedExpertId}/pdf`;
    if (selectedExpertMonth) url += `?month=${selectedExpertMonth}&year=${new Date().getFullYear()}`;
    setShowReportMonthModal(false);
    api.get(url, { responseType:'blob' })
      .then(res => {
        const href = window.URL.createObjectURL(res.data);
        const a = Object.assign(document.createElement('a'), { href, download:`${experts.find(e=>e.id===selectedExpertId)?.name||'expert'}_Report${selectedExpertMonth?`_M${selectedExpertMonth}`:''}.pdf` });
        document.body.appendChild(a); a.click(); a.remove();
        window.URL.revokeObjectURL(href); setSelectedExpertMonth('');
      })
      .catch(()=>alert('Download failed.'));
  };

  const districts    = useMemo(()=>Array.from(new Set(brcs.map(b=>b.district).filter(Boolean))).sort(),[brcs]);
  const filteredBrcs = useMemo(()=>selectedDistrict?brcs.filter(b=>b.district===selectedDistrict):brcs,[selectedDistrict,brcs]);

  const stats = useMemo(()=>{
    const codes   = new Set(filteredBrcs.map(b=>b.code));
    const fEv     = selectedDistrict ? events.filter(e=>codes.has(e.brcCode)) : events;
    return [
      { label:'Total BRCs',         value:filteredBrcs.length, icon:'account_balance' },
      { label:'Programs Conducted', value:fEv.length,          icon:'event_available' },
      { label:'Student Footfall',   value:fEv.reduce((s,e)=>s+(e.studentsCount||0),0).toLocaleString(), icon:'groups' },
      { label:'Teacher Footfall',   value:fEv.reduce((s,e)=>s+(e.teachersCount||0),0).toLocaleString(), icon:'school' },
    ];
  },[selectedDistrict,filteredBrcs,events]);

  const handleLogout = ()=>{ logout(); navigate('/'); };

  /* ─── Inline style blocks ─── */
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    .sp-root { font-family:'Plus Jakarta Sans','Inter',sans-serif; }
    .sp-root *, .sp-root *::before, .sp-root *::after { box-sizing:border-box; margin:0; padding:0; }

    /* layout */
    .sp-shell  { display:flex; min-height:100vh; position:relative; overflow:hidden; }
    
    /* Auto-collapsing Sidebar */
    .sp-sidebar-wrapper { width:112px; flex-shrink:0; position:relative; z-index:50; }
    .sp-sidebar { 
      position:fixed; top:24px; left:24px; bottom:24px; 
      width:88px; 
      border-radius:24px; 
      display:flex; flex-direction:column; 
      overflow:hidden; overflow-y:auto;
      padding:28px 14px 24px; 
      background: linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.25) 100%);
      backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);
      border:1px solid rgba(255,255,255,0.85);
      box-shadow: 0 12px 40px 0 rgba(31,38,135,0.07), inset 0 1px 2px rgba(255,255,255,0.9);
      transition:width 0.35s cubic-bezier(0.4,0,0.2,1), box-shadow 0.35s, transform 0.35s;
      z-index: 50;
    }
    .sp-sidebar::-webkit-scrollbar { display:none; }
    @keyframes pulse-logo {
      0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 rgba(129,140,248,0); }
      50% { transform: scale(1.1); opacity: 1; box-shadow: 0 0 40px rgba(129,140,248,0.5); }
      100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 rgba(129,140,248,0); }
    }
    @keyframes rotate-logo {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .sp-sidebar:hover { 
      width:280px; 
      box-shadow: 20px 0 80px -10px rgba(0,0,0,0.15), 0 30px 80px 0 rgba(31,38,135,0.2), inset 0 1px 2px rgba(255,255,255,1);
      transform:translateY(-2px) translateZ(0);
    }
    
    .sp-sidebar-text {
      opacity:0;
      white-space:nowrap;
      transition:opacity 0.25s;
      pointer-events:none;
    }
    .sp-sidebar:hover .sp-sidebar-text {
      opacity:1;
      pointer-events:auto;
      transition-delay:0.1s;
    }

    .sp-main  { flex:1; min-width:0; overflow-y:auto; display:flex; flex-direction:column; }

    /* background removed in favor of AuroraBackground */
    .sp-blob { position:fixed; border-radius:50%; filter:blur(72px); pointer-events:none; z-index:0; }

    /* glass card */
    .sp-card { border-radius:18px; transition:transform .25s cubic-bezier(.4,0,.2,1), box-shadow .25s; }
    .sp-card:hover { transform:translateY(-2px); box-shadow:0 16px 48px rgba(31,38,135,0.12), inset 0 1px 2px rgba(255,255,255,1) !important; }

    /* nav btn */
    .sp-nav-btn { display:flex; align-items:center; gap:10px; padding:8px 10px; width:100%;
      border:none; cursor:pointer; text-align:left; border-radius:12px;
      border-left:3px solid transparent; transition:background .15s; background:transparent; }
    .sp-nav-btn:hover { background:rgba(99,102,241,0.07); }
    .sp-nav-btn.is-active { background:rgba(99,102,241,0.11); border-left-color:#6366f1; }

    /* stat wave */
    .sp-wave { position:absolute; bottom:0; left:0; right:0; width:100%; pointer-events:none; }

    /* scrollbar */
    .sp-main::-webkit-scrollbar { width:4px; }
    .sp-main::-webkit-scrollbar-track { background:transparent; }
    .sp-main::-webkit-scrollbar-thumb { background:rgba(99,102,241,0.18); border-radius:4px; }

    @keyframes spUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    .sp-up { animation:spUp .5s cubic-bezier(.4,0,.2,1) both; }

    /* stat grid */
    .sp-stat-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
    @media(max-width:1100px){ .sp-stat-grid{ grid-template-columns:repeat(2,1fr); } }
    @media(max-width:640px) { .sp-stat-grid{ grid-template-columns:1fr; } }

    /* mgmt grid */
    .sp-mgmt-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:18px; }
    @media(max-width:820px) { .sp-mgmt-grid{ grid-template-columns:1fr; } }

    /* mobile */
    .sp-mob-bar { display:none; }
    @media(max-width:767px){
      .sp-sidebar-wrapper { display:none; }
      .sp-sidebar { 
        top:0; left:0; bottom:0; height:100vh; width:280px; border-radius:0;
        transform:translateX(-100%); transition:transform .28s cubic-bezier(.4,0,.2,1); 
      }
      .sp-sidebar.open { transform:translateX(0); }
      .sp-sidebar-text { opacity: 1; white-space: normal; pointer-events: auto; }
      
      .sp-mob-bar { display:flex; align-items:center; gap:12px; padding:12px 18px; flex-shrink:0;
        position:sticky; top:0; z-index:30;
        background:rgba(255,255,255,0.72); backdrop-filter:blur(16px);
        border-bottom:1px solid rgba(255,255,255,0.8); }
      .sp-main { margin-left:0 !important; }
    }

    /* override MessageComposer internal styles to blend with glass */
    .sp-composer-wrap > section {
      background:transparent !important;
      border:none !important;
      box-shadow:none !important;
      border-radius:0 !important;
    }
  `;

  return (
    <div className="sp-root">
      <style>{css}</style>

      {/* ── Splash Screen ── */}
      {showSplash && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'linear-gradient(135deg, #f8fafc 0%, #edf2f8 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          transition: 'opacity 0.6s ease',
          opacity: splashFade ? 0 : 1,
          pointerEvents: 'none'
        }}>
          <div style={{
            width: 90, height: 90, background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: '42px', fontWeight: '800',
            animation: 'pulse-logo 2s ease-in-out infinite'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 48, fontVariationSettings:"'FILL' 1", animation: 'rotate-logo 4s linear infinite' }}>hub</span>
          </div>
          <h1 style={{
            marginTop: 32, fontSize: 32, fontWeight: 800, color: '#0f172a',
            letterSpacing: '0.15em'
          }}>
            STREAM PORTAL
          </h1>
          <div style={{
            marginTop: 12, fontSize: 13, color: '#64748b', fontWeight: 600, letterSpacing: '0.1em',
            textTransform: 'uppercase'
          }}>
            Initializing Workspace
          </div>
        </div>
      )}

      {/* ── Background ── */}
      <div className="sp-bg" style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'linear-gradient(135deg, #f8fafc 0%, #edf2f8 100%)' }} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={()=>setSidebarOpen(false)} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.22)',backdropFilter:'blur(3px)',zIndex:40 }}/>
      )}

      {/* ════════ SHELL ════════ */}
      <div className="sp-shell" style={{ position:'relative', zIndex:1 }}>

        {/* ════════ SIDEBAR ════════ */}
        <div className="sp-sidebar-wrapper">
          <aside className={`sp-sidebar ${sidebarOpen?'open':''}`}>
            
            {/* Brand */}
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:32, paddingLeft:11, overflow:'hidden' }}>
              <div style={{ width:40,height:40,borderRadius:12,flexShrink:0,background:'linear-gradient(135deg,#6366f1,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 14px rgba(99,102,241,0.38)' }}>
                <span className="material-symbols-outlined" style={{ color: '#ffffff',fontSize:22,fontVariationSettings:"'FILL' 1" }}>hub</span>
              </div>
              <div className="sp-sidebar-text" style={{ flexShrink:0 }}>
                <p style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:'0.14em',color: '#1e1b4b',lineHeight:1 }}>STREAM PORTAL</p>
                <p style={{ fontSize:11,color:'#818cf8',letterSpacing:'0.1em',textTransform:'uppercase',marginTop:4,fontWeight:800 }}>Administration</p>
              </div>
            </div>

            {/* User card */}
            <div onClick={()=>{ setActiveNav('My Profile'); setSidebarOpen(false); }}
              style={{ background:'rgba(255,255,255,0.4)', borderRadius:16, padding:'10px', cursor:'pointer', marginBottom:28, border:'1px solid rgba(255,255,255,0.6)', overflow:'hidden', flexShrink:0 }}
            >
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:40,height:40,borderRadius:'50%',flexShrink:0,position:'relative',overflow:'hidden',background:'linear-gradient(135deg,#2563eb,#1d4ed8)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:16,color: '#ffffff',boxShadow:'0 3px 10px rgba(37,99,235,0.32)' }}>
                  <span style={{ position:'relative',zIndex:1 }}>{user?.name?.charAt(0)?.toUpperCase()}</span>
                  {user?.avatar && <img src={`${import.meta.env.VITE_API_URL||'/api'}/uploads/${user.avatar}`} alt="avatar" style={{ position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',zIndex:2 }} onError={e=>e.target.style.display='none'}/>}
                </div>
                <div className="sp-sidebar-text" style={{ flex:1,minWidth:0 }}>
                  <p style={{ fontSize:14,fontWeight:800,color: '#1e1b4b',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{user?.name||'Administrator'}</p>
                  <p style={{ fontSize:10,color:'#818cf8',textTransform:'uppercase',letterSpacing:'0.09em',fontWeight:800,marginTop:2 }}>System Admin</p>
                </div>
              </div>
            </div>

            {/* Nav label */}
            <p className="sp-sidebar-text" style={{ fontSize:10,fontWeight:800,color:T.subtle,letterSpacing:'0.15em',textTransform:'uppercase',paddingLeft:16,marginBottom:12 }}>Menu</p>

            {/* Nav items */}
            <nav style={{ flex:1,display:'flex',flexDirection:'column',gap:4 }}>
              {ADMIN_NAV.map(nav=>{
                const active = activeNav===nav.label;
                return (
                  <button key={nav.label}
                    className={`sp-nav-btn ${active?'is-active':''}`}
                    onClick={()=>{ if(nav.label==='Observation Forms'){setShowFormsModal(true);setSidebarOpen(false);} else{setActiveNav(nav.label);setSidebarOpen(false);} }}
                    style={{ padding: '8px 10px', overflow:'hidden', borderRadius: 14 }}
                  >
                    <div style={{ width:40,height:40,borderRadius:12,flexShrink:0,background:active?'rgba(99,102,241,0.18)':'transparent',display:'flex',alignItems:'center',justifyContent:'center' }}>
                      <span className="material-symbols-outlined" style={{ fontSize:22,color:active?'#1e1b4b':'#64748b',fontVariationSettings:"'FILL' 0,'wght' 300" }}>{nav.icon}</span>
                    </div>
                    <span className="sp-sidebar-text" style={{ fontSize:15,fontWeight:active?800:600,color:active?'#4338ca':T.body, marginLeft:4 }}>{nav.label}</span>
                    {active && <div className="sp-sidebar-text" style={{ marginLeft:'auto',width:6,height:6,borderRadius:'50%',background:'#1e1b4b',flexShrink:0 }}/>}
                  </button>
                );
              })}
            </nav>

            {/* Logout */}
            <div style={{ borderTop:'1px solid rgba(99,102,241,0.1)',paddingTop:20,marginTop:12 }}>
              <button onClick={handleLogout} className="sp-nav-btn"
                onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.08)'}
                onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                style={{ padding: '8px 10px', overflow:'hidden', borderRadius: 14 }}
              >
                <div style={{ width:40,height:40,borderRadius:12,background:'rgba(239,68,68,0.1)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:22,color:'#ef4444' }}>logout</span>
                </div>
                <span className="sp-sidebar-text" style={{ fontSize:15,fontWeight:700,color:'#475569', marginLeft:4 }}>Log Out</span>
              </button>
            </div>
          </aside>
        </div>

        {/* ════════ MAIN ════════ */}
        <main className="sp-main">

          {/* Mobile bar */}
          <div className="sp-mob-bar">
            <button onClick={()=>setSidebarOpen(!sidebarOpen)} style={{ background:'rgba(99,102,241,0.1)',border:'none',borderRadius:9,padding:7,cursor:'pointer' }}>
              <span className="material-symbols-outlined" style={{ color: '#1e1b4b',fontSize:20 }}>menu</span>
            </button>
            <p style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:15,color: '#1e1b4b',letterSpacing:'0.12em' }}>STREAM PORTAL</p>
          </div>

          {/* ── OVERVIEW ── */}
          {activeNav==='Overview' && (
            <div className="sp-up" style={{ padding:'26px 26px 40px',display:'flex',flexDirection:'column',gap:20 }}>

              {/* Quick-manage */}
              <div className="sp-mgmt-grid">
                {/* BRC */}
                <div className="sp-card" style={{ ...G(0.65,22),padding:26 }}>
                  <div style={{ display:'flex',alignItems:'center',gap:14,marginBottom:22 }}>
                    <div style={{ width:48,height:48,borderRadius:14,background:'rgba(99,102,241,0.12)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize:24,color: '#1e1b4b',fontVariationSettings:"'FILL' 0,'wght' 300" }}>hub</span>
                    </div>
                    <div>
                      <p style={{ fontSize:17,fontWeight:800,color:T.heading }}>Manage STREAM Hub</p>
                      <p style={{ fontSize:14,color:T.muted,marginTop:3 }}>Select a BRC to edit details</p>
                    </div>
                  </div>
                  <div style={{ display:'flex',gap:12 }}>
                    <div style={{ position:'relative',flex:1 }}>
                      <span className="material-symbols-outlined" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#a5b4fc',pointerEvents:'none' }}>search</span>
                      <select value={selectedBrcCode} onChange={e=>setSelectedBrcCode(e.target.value)} style={{ ...SEL,width:'100%',padding:'12px 30px 12px 40px' }}>
                        <option value="">Select BRC Hub…</option>
                        {filteredBrcs.map(b=><option key={b.code} value={b.code}>{b.location}/{b.name}</option>)}
                      </select>
                      <span className="material-symbols-outlined" style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#cbd5e1',pointerEvents:'none' }}>expand_more</span>
                    </div>
                    <button onClick={()=>setShowBrcManageModal(true)} disabled={!selectedBrcCode}
                      style={{ flexShrink:0,padding:'12px 24px',border:'none',borderRadius:12,background:'linear-gradient(135deg,#2563eb,#1d4ed8)',color: '#ffffff',fontSize:15,fontWeight:800,cursor:!selectedBrcCode?'not-allowed':'pointer',boxShadow:'0 4px 14px rgba(37,99,235,0.36)',opacity:1 }}>
                      Manage
                    </button>
                  </div>
                </div>

                {/* Expert */}
                <div className="sp-card" style={{ ...G(0.65,22),padding:26 }}>
                  <div style={{ display:'flex',alignItems:'center',gap:14,marginBottom:22 }}>
                    <div style={{ width:48,height:48,borderRadius:14,background:'rgba(99,102,241,0.12)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize:24,color: '#1e1b4b',fontVariationSettings:"'FILL' 0,'wght' 300" }}>person_add</span>
                    </div>
                    <div>
                      <p style={{ fontSize:17,fontWeight:800,color:T.heading }}>Manage STREAM Expert</p>
                      <p style={{ fontSize:14,color:T.muted,marginTop:3 }}>Assign or remove BRC hubs</p>
                    </div>
                  </div>
                  <div style={{ display:'flex',gap:12 }}>
                    <div style={{ position:'relative',flex:1 }}>
                      <span className="material-symbols-outlined" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#6ee7b7',pointerEvents:'none' }}>person</span>
                      <select value={selectedExpertId} onChange={e=>setSelectedExpertId(e.target.value)} style={{ ...SEL,width:'100%',padding:'12px 30px 12px 40px' }}>
                        <option value="">Select Expert…</option>
                        <option value="all">All Experts</option>
                        {experts.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
                      </select>
                      <span className="material-symbols-outlined" style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#cbd5e1',pointerEvents:'none' }}>expand_more</span>
                    </div>
                    <div style={{ display:'flex',gap:10,flexShrink:0 }}>
                      <button onClick={()=>setShowExpertManageModal(true)} disabled={!selectedExpertId||selectedExpertId==='all'}
                        style={{ padding:'12px 20px',border:'none',borderRadius:12,background:'linear-gradient(135deg,#2563eb,#1d4ed8)',color: '#ffffff',fontSize:15,fontWeight:800,cursor:(!selectedExpertId||selectedExpertId==='all')?'not-allowed':'pointer',boxShadow:'0 4px 14px rgba(37,99,235,0.3)',opacity:1 }}>
                        Manage
                      </button>
                      <button onClick={()=>setShowReportMonthModal(true)} disabled={!selectedExpertId}
                        style={{ padding:'12px 18px',border:'1px solid rgba(99,102,241,0.22)',borderRadius:12,background:'rgba(99,102,241,0.08)',color: '#1e1b4b',fontSize:14,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',gap:6,opacity:!selectedExpertId?0.42:1 }}>
                        <span className="material-symbols-outlined" style={{ fontSize:18 }}>trending_up</span>
                        Activity Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats header */}
              <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16, marginTop:8 }}>
                <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                  <div style={{ width:5,height:28,borderRadius:4,background:'linear-gradient(to bottom,#2563eb,#1d4ed8)',flexShrink:0 }}/>
                  <p style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:26,letterSpacing:'0.07em',color:T.heading }}>Overall System Stats</p>
                </div>
                <div style={{ position:'relative' }}>
                  <span className="material-symbols-outlined" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#a5b4fc',pointerEvents:'none' }}>filter_alt</span>
                  <select value={selectedDistrict} onChange={e=>{ setSelectedDistrict(e.target.value); setSelectedBrcCode(''); }}
                    style={{ ...SEL,padding:'10px 36px 10px 38px',minWidth:190 }}>
                    <option value="">All Districts Filter</option>
                    {districts.map(d=><option key={d} value={d}>{d}</option>)}
                  </select>
                  <span className="material-symbols-outlined" style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'#cbd5e1',pointerEvents:'none' }}>expand_more</span>
                </div>
              </div>

              {/* Stat cards */}
              <div className="sp-stat-grid">
                {stats.map((s,i)=>{
                  const m = STAT_META[i];
                  return (
                    <div key={s.label} className="sp-card"
                      style={{ ...G(0.68,22),padding:'24px 24px 20px',position:'relative',overflow:'hidden',display:'flex',flexDirection:'column',justifyContent:'space-between',minHeight:200 }}>
                      {/* Wave — taller, covers bottom third */}
                      <svg viewBox="0 0 300 90" preserveAspectRatio="none" className="sp-wave" style={{ height:72 }}>
                        <path d="M0 50 Q75 18 150 48 Q225 78 300 48 L300 90 L0 90 Z" fill={m.wave1} opacity={0.38}/>
                        <path d="M0 62 Q75 36 150 60 Q225 84 300 62 L300 90 L0 90 Z" fill={m.wave2} opacity={0.32}/>
                      </svg>

                      {/* Icon — top-right floating badge */}
                      <div style={{ display:'flex', justifyContent:'flex-end', position:'relative', zIndex:1 }}>
                        <div style={{
                          width:64, height:64, borderRadius:18,
                          background:m.iconBg,
                          border:`1.5px solid ${m.iconColor}28`,
                          display:'flex', alignItems:'center', justifyContent:'center',
                          boxShadow:`0 6px 20px ${m.iconColor}28`,
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize:32, color:m.iconColor, fontVariationSettings:"'FILL' 0,'wght' 300" }}>{s.icon}</span>
                        </div>
                      </div>

                      {/* Value + label — bottom-left */}
                      <div style={{ position:'relative', zIndex:1, marginTop:'auto', paddingTop:16 }}>
                        <p style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:56, color:T.heading, lineHeight:1, letterSpacing:'0.02em' }}>{s.value}</p>
                        <p style={{ fontSize:13, fontWeight:800, color:T.muted, textTransform:'uppercase', letterSpacing:'0.09em', marginTop:8 }}>{s.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Broadcast — just wrap MessageComposer, it has its own header */}
              <div className="sp-card sp-composer-wrap"
                style={{ ...G(0.68,22),borderRadius:18,overflow:'hidden' }}>
                <MessageComposer />
              </div>

            </div>
          )}

          {activeNav==='User Management'      && <div style={{ padding:'26px 32px' }} className="sp-up"><UserManagementTab /></div>}
          {activeNav==='Program Reports'      && <div style={{ padding:'26px 32px' }} className="sp-up"><ReportsPage /></div>}
          {activeNav==='Stock Administration' && <div style={{ padding:'26px 26px' }} className="sp-up"><StockAdministrationPage /></div>}
          {activeNav==='My Profile'           && <div style={{ flex:1,overflowY:'auto' }}><ProfilePage /></div>}
          {activeNav==='Broadcast Logs'       && <div style={{ padding:'26px 26px' }} className="sp-up"><BroadcastLogsTab /></div>}

          {!['Overview','User Management','Program Reports','Stock Administration','My Profile','Broadcast Logs'].includes(activeNav) && (
            <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:1,gap:12,color:'#94a3b8' }} className="sp-up">
              <span className="material-symbols-outlined" style={{ fontSize:48,opacity:0.2 }}>construction</span>
              <p style={{ fontSize:14 }}>The <strong>{activeNav}</strong> module is under construction.</p>
            </div>
          )}
        </main>
      </div>{/* sp-shell */}

      {/* ════ MODALS ════ */}
      {showFormsModal && <AdminFormDashboard onClose={()=>setShowFormsModal(false)} />}
      {showExpertManageModal && <UserManageModal type="experts" entityName="STREAM Expert" initialUserId={selectedExpertId} onClose={()=>setShowExpertManageModal(false)} />}

      {showReportMonthModal && (
        <div style={{ position:'fixed',inset:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:16 }}>
          <div style={{ position:'absolute',inset:0,background:'rgba(30,27,75,0.28)',backdropFilter:'blur(8px)' }} onClick={()=>setShowReportMonthModal(false)}/>
          <div className="sp-card sp-up" style={{ position:'relative',borderRadius:22,width:'100%',maxWidth:380,padding:28,...G(0.9,28),boxShadow:'0 24px 60px rgba(99,102,241,0.18)' }}>
            <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:18 }}>
              <div style={{ display:'flex',alignItems:'center',gap:11 }}>
                <div style={{ width:36,height:36,borderRadius:10,background:'rgba(99,102,241,0.12)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:18,color: '#1e1b4b' }}>picture_as_pdf</span>
                </div>
                <div>
                  <p style={{ fontSize:15,fontWeight:700,color: '#1e1b4b' }}>Download Report</p>
                  <p style={{ fontSize:11,color:'#94a3b8',marginTop:1 }}>Select month or full year</p>
                </div>
              </div>
              <button onClick={()=>setShowReportMonthModal(false)} style={{ background:'rgba(148,163,184,0.1)',border:'none',borderRadius:8,width:30,height:30,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize:18,color:'#94a3b8' }}>close</span>
              </button>
            </div>
            <div style={{ height:1,background:'rgba(99,102,241,0.1)',marginBottom:18 }}/>
            <p style={{ fontSize:10.5,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:7 }}>Month</p>
            <div style={{ position:'relative',marginBottom:22 }}>
              <select value={selectedExpertMonth} onChange={e=>setSelectedExpertMonth(e.target.value)} style={{ ...SEL,width:'100%',padding:'10px 34px 10px 14px' }}>
                <option value="">All Time (Full Year)</option>
                {Array.from({length:12},(_,i)=>i+1).map(m=><option key={m} value={m}>{new Date(0,m-1).toLocaleString('default',{month:'long'})}</option>)}
              </select>
              <span className="material-symbols-outlined" style={{ position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',fontSize:16,color:'#cbd5e1',pointerEvents:'none' }}>expand_more</span>
            </div>
            <div style={{ display:'flex',gap:10,justifyContent:'flex-end' }}>
              <button onClick={()=>setShowReportMonthModal(false)} style={{ padding:'9px 18px',borderRadius:10,border:'1px solid rgba(99,102,241,0.18)',background:'transparent',fontSize:13,fontWeight:600,color:'#64748b',cursor:'pointer' }}>Cancel</button>
              <button onClick={handleExpertReportDownload} style={{ padding:'9px 22px',borderRadius:10,border:'none',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',color: '#ffffff',fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',gap:7,boxShadow:'0 4px 14px rgba(99,102,241,0.36)' }}>
                <span className="material-symbols-outlined" style={{ fontSize:15 }}>download</span>Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
