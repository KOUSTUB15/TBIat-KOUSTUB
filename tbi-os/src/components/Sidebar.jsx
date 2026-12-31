import React from 'react';
import { Building2, LogOut, Cloud, CloudOff } from 'lucide-react';

export default function Sidebar({
  meta,
  roleLabel,
  tabs,
  activeTab,
  onSelectTab,
  onOpenSync,
  syncConnected,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            {meta.logoDataUrl ? (
              <img src={meta.logoDataUrl} alt="Logo" />
            ) : (
              <Building2 size={20} />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {meta.institutionName}
            </div>
            <div className="brand-sub">{roleLabel}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(tab.id);
                  onCloseMobile();
                }}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="btn" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={onOpenSync}>
            {syncConnected ? <Cloud size={15} /> : <CloudOff size={15} />}
            <span>{syncConnected ? 'GitHub Gist Connected' : 'Connect GitHub Gist'}</span>
          </button>
          <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={onLogout}>
            <LogOut size={15} />
            <span>Switch Portal / Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
