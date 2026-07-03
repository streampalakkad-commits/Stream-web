import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Layers, Activity, Settings, FileText, AlertTriangle, Bell, MessageSquare } from 'lucide-react';
import StockMonitoring from '../../components/admin/StockMonitoring';
import StockForms from '../../components/admin/StockForms';
import StockReports from '../../components/admin/StockReports';
import StockCompare from '../../components/admin/StockCompare';
import api from '../../lib/api';

/* ─── Shared style tokens (inline-only, no Tailwind color tokens) ─── */
const glass = {
  background: 'rgba(255,255,255,0.65)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(255,255,255,0.78)',
  borderRadius: '18px',
};

const btnPrimary = {color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  padding: '10px 20px',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const sectionHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const accentBar = {
  width: '4px',
  height: '28px',
  borderRadius: '4px',
  background: 'linear-gradient(180deg,#2563eb,#1d4ed8)',
  flexShrink: 0,
};

export default function StockAdministrationPage() {
  const [activeTab, setActiveTab] = useState('monitoring');
  const [alerts, setAlerts] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPopupModal, setShowPopupModal] = useState(false);
  const [unreadOutStockCount, setUnreadOutStockCount] = useState(0);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/admin/messages');
      if (res.data) {
        const systemAlerts = res.data.filter(m =>
          m.to && m.to.includes('ADMIN') &&
          (m.type === 'LOW_STOCK_ALERT' || m.type === 'OUT_OF_STOCK_ALERT' || m.type === 'STOCK_REMARK')
        ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setAlerts(systemAlerts.slice(0, 10));

        const outOfStockUnread = systemAlerts.filter(m => m.type === 'OUT_OF_STOCK_ALERT' && !m.read);
        if (outOfStockUnread.length > 0) {
          setUnreadOutStockCount(outOfStockUnread.length);
          setShowPopupModal(true);
        }
      }
    } catch (err) {
      console.error('Failed to fetch alerts', err);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/admin/messages/${id}/read`);
      setAlerts(alerts.map(a => a.id === id ? { ...a, read: true } : a));
      const updatedUnread = alerts.filter(m => m.type === 'OUT_OF_STOCK_ALERT' && !m.read && m.id !== id).length;
      if (updatedUnread === 0) setShowPopupModal(false);
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.delete(`/admin/messages/${id}`);
      setAlerts(alerts.filter(a => a.id !== id));
    } catch (err) {
      console.error('Failed to delete message', err);
    }
  };

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  const tabs = [
    { id: 'monitoring', label: 'Monitoring', Icon: Activity },
    { id: 'management', label: 'Management', Icon: Settings },
    { id: 'reports', label: 'Reports', Icon: FileText },
    { id: 'compare', label: 'Compare', Icon: Layers },
  ];

  return (
    <>
      {/* ── Out of Stock Popup Modal ── */}
      {showPopupModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px', backdropFilter: 'blur(6px)' }}>
          <div style={{ ...glass, padding: '32px 28px', width: '100%', maxWidth: '420px', boxShadow: '0 24px 80px rgba(0,0,0,0.25)', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', background: 'rgba(239,68,68,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <AlertTriangle style={{ width: '32px', height: '32px', color: '#dc2626' }} />
            </div>
            <h2 style={{ margin: '0 0 10px', fontSize: '22px', fontWeight: 800, color: '#ffffff' }}>Out of Stock Alert!</h2>
            <p style={{ margin: '0 0 24px', color: '#475569', fontSize: '14px', lineHeight: 1.6 }}>
              You have <strong style={{ color: '#dc2626' }}>{unreadOutStockCount}</strong> unread notification{unreadOutStockCount > 1 ? 's' : ''} indicating items are completely out of stock.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setShowPopupModal(false)}
                style={{ padding: '10px 20px', fontWeight: 600, color: '#475569', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.78)', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', transition: 'background 0.15s' }}
                onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.85)'}
                onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.6)'}
              >
                Dismiss
              </button>
              <button
                onClick={() => { setShowPopupModal(false); setShowNotifications(true); }}
                style={{ padding: '10px 20px', fontWeight: 700, color: '#1e1b4b', background: 'linear-gradient(135deg,#ef4444,#dc2626)', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 16px rgba(239,68,68,0.35)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={ev => { ev.currentTarget.style.transform='translateY(-2px)'; ev.currentTarget.style.boxShadow='0 8px 24px rgba(239,68,68,0.45)'; }}
                onMouseLeave={ev => { ev.currentTarget.style.transform=''; ev.currentTarget.style.boxShadow='0 4px 16px rgba(239,68,68,0.35)'; }}
              >
                View Alerts
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Page wrapper ── */}
      <div style={{ padding: '26px', height: '100%', display: 'flex', flexDirection: 'column', gap: '20px', boxSizing: 'border-box' }}>

        {/* ── Page Header ── */}
        <div style={{ ...glass, padding: '20px 24px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ padding: '12px', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(99,102,241,0.35)' }}>
              <Layers style={{ width: '22px', height: '22px', color: '#ffffff' }} />
            </div>
            <div>
              <div style={sectionHeaderStyle}>
                <div style={accentBar} />
                <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 900, color: '#1e1b4b', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.5px' }}>
                  Stock Administration
                </h1>
              </div>
              <p style={{ margin: '4px 0 0 16px', color: '#475569', fontSize: '13px' }}>Comprehensive overview and management of all hub stocks.</p>
            </div>
          </div>

          {/* ── Bell / Notifications ── */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{ padding: '10px', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.78)', borderRadius: '12px', cursor: 'pointer', position: 'relative', transition: 'background 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.9)'}
              onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.6)'}
            >
              <Bell style={{ width: '22px', height: '22px', color: '#475569' }} />
              {unreadAlertsCount > 0 && (
                <span style={{ position: 'absolute', top: '6px', right: '6px', width: '10px', height: '10px', background: '#ef4444', border: '2px solid #fff', borderRadius: '50%' }} />
              )}
            </button>

            {/* Notifications dropdown */}
            {showNotifications && (
              <div style={{ position: 'absolute', right: 0, marginTop: '10px', width: '460px', ...glass, boxShadow: '0 16px 60px rgba(0,0,0,0.18)', zIndex: 50, overflow: 'hidden' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.78)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99,102,241,0.06)', borderRadius: '18px 18px 0 0' }}>
                  <h3 style={{ margin: 0, fontWeight: 800, color: '#1e1b4b', fontSize: '14px' }}>System Alerts</h3>
                  {unreadAlertsCount > 0 && (
                    <span style={{ fontSize: '11px', fontWeight: 700, background: 'rgba(239,68,68,0.15)', color: '#dc2626', padding: '3px 10px', borderRadius: '999px' }}>{unreadAlertsCount} unread</span>
                  )}
                </div>
                <div style={{ maxHeight: '480px', overflowY: 'auto' }}>
                  {alerts.length === 0 ? (
                    <div style={{ padding: '28px', textAlign: 'center', color: '#475569', fontSize: '13px' }}>
                      No active stock alerts.
                    </div>
                  ) : (
                    <div>
                      {alerts.map(alert => {
                        const isOutOfStock = alert.type === 'OUT_OF_STOCK_ALERT';
                        const isRemark = alert.type === 'STOCK_REMARK';
                        const Icon = isRemark ? MessageSquare : AlertTriangle;

                        const alertBg = isOutOfStock
                          ? 'rgba(239,68,68,0.92)'
                          : isRemark
                          ? 'rgba(59,130,246,0.08)'
                          : 'rgba(239,68,68,0.07)';
                        const alertText = isOutOfStock ? '#fff' : isRemark ? '#1e3a5f' : '#7f1d1d';
                        const alertSubText = isOutOfStock ? 'rgba(255,255,255,0.7)' : isRemark ? '#475569' : '#b91c1c';
                        const iconColor = isOutOfStock ? '#fff' : isRemark ? '#3b82f6' : '#ef4444';

                        return (
                          <div
                            key={alert.id}
                            style={{ padding: '14px 18px', background: alertBg, borderBottom: '1px solid rgba(255,255,255,0.3)', opacity: alert.read ? 0.65 : 1, transition: 'opacity 0.2s' }}
                          >
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                <Icon style={{ width: '18px', height: '18px', color: iconColor, flexShrink: 0, marginTop: '2px' }} />
                                <div>
                                  <p style={{ margin: 0, fontWeight: 600, fontSize: '13px', color: alertText, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{alert.content}</p>
                                  <p style={{ margin: '4px 0 0', fontSize: '11px', color: alertSubText }}>{new Date(alert.createdAt).toLocaleString()}</p>
                                </div>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end', flexShrink: 0 }}>
                                <button
                                  onClick={() => handleDeleteMessage(alert.id)}
                                  style={{ padding: '4px', borderRadius: '50%', background: 'rgba(0,0,0,0.1)', border: 'none', cursor: 'pointer', color: alertText, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s' }}
                                  title="Delete message"
                                  onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(0,0,0,0.2)'}
                                  onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(0,0,0,0.1)'}
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                                </button>
                                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                                  {!alert.read && (
                                    <button
                                      onClick={() => handleMarkAsRead(alert.id)}
                                      style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.12)', border: 'none', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', cursor: 'pointer', color: alertText, transition: 'background 0.15s' }}
                                      onMouseEnter={ev => ev.currentTarget.style.background = 'rgba(0,0,0,0.22)'}
                                      onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(0,0,0,0.12)'}
                                    >
                                      Read
                                    </button>
                                  )}
                                  <button
                                    onClick={() => { setShowNotifications(false); setActiveTab('management'); }}
                                    style={{ padding: '4px 8px', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '6px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', cursor: 'pointer', color: '#dc2626', transition: 'background 0.15s' }}
                                    onMouseEnter={ev => ev.currentTarget.style.background = '#fff'}
                                    onMouseLeave={ev => ev.currentTarget.style.background = 'rgba(255,255,255,0.9)'}
                                  >
                                    Manage
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Tab Bar ── */}
        <div style={{ ...glass, padding: '6px', flexShrink: 0, display: 'flex', gap: '4px' }}>
          {tabs.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  flex: 1,
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s',
                  background: isActive ? 'linear-gradient(135deg,#2563eb,#1d4ed8)' : 'transparent',
                  color: isActive ? '#fff' : '#475569',
                  boxShadow: isActive ? '0 4px 16px rgba(99,102,241,0.35)' : 'none',
                }}
                onMouseEnter={ev => { if (!isActive) ev.currentTarget.style.background = 'rgba(99,102,241,0.08)'; }}
                onMouseLeave={ev => { if (!isActive) ev.currentTarget.style.background = 'transparent'; }}
              >
                <Icon style={{ width: '15px', height: '15px' }} />
                {label}
              </button>
            );
          })}
        </div>

        {/* ── Tab Content ── */}
        <div style={{ ...glass, flex: 1, padding: '24px', minHeight: '0', overflowY: 'auto' }}>
          {activeTab === 'monitoring' && (
            <div>
              <StockMonitoring />
            </div>
          )}

          {activeTab === 'management' && (
            <StockForms onActionComplete={fetchAlerts} />
          )}

          {activeTab === 'reports' && (
            <StockReports />
          )}

          {activeTab === 'compare' && (
            <StockCompare />
          )}
        </div>

      </div>
    </>
  );
}
