import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Users,
  Rocket,
  Calendar,
  FileText,
  Settings,
  Cloud,
  RefreshCw,
  Sun,
  Moon,
  Shield,
  Database,
  Award,
  Layers,
  Briefcase,
  Menu,
} from 'lucide-react';
import { createEmptyDatabase } from './data/initialData';
import {
  loadLocalDb,
  saveLocalDb,
  loadGistConfig,
  pushToGist,
  pullFromGist,
} from './lib/gistSync';
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import CloudSyncModal from './components/CloudSyncModal';
import FounderPortal from './portals/FounderPortal';
import HeadPortal from './portals/HeadPortal';
import ManagerPortal from './portals/ManagerPortal';
import StartupPortal from './portals/StartupPortal';
import MentorPortal from './portals/MentorPortal';

const PORTAL_TABS = {
  founder: [
    { id: 'overview', label: 'Campuses & ARR', icon: Building2 },
    { id: 'branding', label: 'TBI Branding', icon: Settings },
    { id: 'credentials', label: 'Portal Logins', icon: Shield },
    { id: 'data', label: 'Backup & Demo Data', icon: Database },
  ],
  head: [
    { id: 'dashboard', label: 'Executive & Audits', icon: FileText },
  ],
  manager: [
    { id: 'intake', label: 'Startup Intake', icon: Rocket },
    { id: 'spaces', label: 'Spaces & Labs', icon: Layers },
    { id: 'bookings', label: 'QR Bookings', icon: Calendar },
    { id: 'grants', label: 'Grants & Events', icon: Briefcase },
  ],
  startup: [
    { id: 'pitch', label: 'My Pitch & Cohort', icon: Rocket },
    { id: 'book', label: 'Book Lab / Cabin', icon: Calendar },
  ],
  mentor: [
    { id: 'sessions', label: 'Office Hours Log', icon: Award },
  ],
};

export default function App() {
  const [db, setDb] = useState(() => loadLocalDb() || createEmptyDatabase());
  const [gistConfig, setGistConfig] = useState(() => loadGistConfig());
  const [sessionRole, setSessionRole] = useState(() => localStorage.getItem('tbi_os_role') || null);
  const [activeTab, setActiveTab] = useState('overview');
  const [theme, setTheme] = useState(() => localStorage.getItem('tbi_os_theme') || 'light');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncState, setSyncState] = useState({ status: 'local', text: 'Local Storage' });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tbi_os_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (sessionRole && PORTAL_TABS[sessionRole]) {
      setActiveTab(PORTAL_TABS[sessionRole][0].id);
    }
  }, [sessionRole]);

  // Auto-pull from GitHub Gist on startup if configured
  useEffect(() => {
    if (gistConfig.gistId) {
      setSyncState({ status: 'syncing', text: 'Syncing Gist...' });
      pullFromGist(gistConfig)
        .then((res) => {
          setDb(res.data);
          saveLocalDb(res.data);
          setSyncState({ status: 'synced', text: 'Synced with GitHub Gist' });
        })
        .catch(() => {
          setSyncState({ status: 'error', text: 'Offline (Local Copy)' });
        });
    }
  }, []);

  const updateDb = useCallback(
    (nextDb, shouldPush = true) => {
      const stamped = {
        ...nextDb,
        meta: {
          ...nextDb.meta,
          updatedAt: new Date().toISOString(),
        },
      };
      setDb(stamped);
      saveLocalDb(stamped);

      if (shouldPush && gistConfig.autoSync && gistConfig.token && gistConfig.gistId) {
        setSyncState({ status: 'syncing', text: 'Saving to Gist...' });
        pushToGist(gistConfig, stamped)
          .then(() => setSyncState({ status: 'synced', text: 'Synced with GitHub Gist' }))
          .catch(() => setSyncState({ status: 'error', text: 'Sync failed (saved locally)' }));
      }
    },
    [gistConfig]
  );

  const handleManualPull = async () => {
    if (!gistConfig.gistId) {
      setShowSyncModal(true);
      return;
    }
    setSyncState({ status: 'syncing', text: 'Pulling...' });
    try {
      const res = await pullFromGist(gistConfig);
      updateDb(res.data, false);
      setSyncState({ status: 'synced', text: 'Synced with GitHub Gist' });
    } catch (err) {
      setSyncState({ status: 'error', text: err.message });
    }
  };

  const handleLogin = (role) => {
    localStorage.setItem('tbi_os_role', role);
    setSessionRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('tbi_os_role');
    setSessionRole(null);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const syncConnected = Boolean(gistConfig.gistId && gistConfig.token);

  if (!sessionRole) {
    return (
      <>
        <LoginView
          meta={db.meta}
          credentials={db.credentials}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSync={() => setShowSyncModal(true)}
          onLogin={handleLogin}
          syncConnected={syncConnected}
        />
        {showSyncModal && (
          <CloudSyncModal
            config={gistConfig}
            setConfig={setGistConfig}
            db={db}
            onReplaceDb={(next) => updateDb(next, false)}
            onClose={() => setShowSyncModal(false)}
            onSyncStatusChange={(status, text) => setSyncState({ status, text })}
          />
        )}
      </>
    );
  }

  const tabs = PORTAL_TABS[sessionRole] || [];
  const roleLabel = db.credentials[sessionRole]?.label || sessionRole;

  return (
    <div className="app-shell">
      <Sidebar
        meta={db.meta}
        roleLabel={roleLabel}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSync={() => setShowSyncModal(true)}
        syncConnected={syncConnected}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="btn btn-sm mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                {tabs.find((t) => t.id === activeTab)?.label || roleLabel}
              </div>
              <div className="card-sub">
                {db.meta.collegeName} · AY {db.meta.academicYear}
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <button className="btn btn-sm" onClick={handleManualPull} title="Refresh from GitHub Gist">
              <RefreshCw size={14} /> {syncState.text}
            </button>
            <button className="btn btn-sm" onClick={() => setShowSyncModal(true)}>
              <Cloud size={14} /> Cloud Setup
            </button>
            <button className="btn btn-sm" onClick={toggleTheme} title="Toggle Light/Dark Mode">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <main className="content-wrap">
          {sessionRole === 'founder' && (
            <FounderPortal db={db} updateDb={updateDb} activeTab={activeTab} />
          )}
          {sessionRole === 'head' && <HeadPortal db={db} />}
          {sessionRole === 'manager' && (
            <ManagerPortal db={db} updateDb={updateDb} activeTab={activeTab} />
          )}
          {sessionRole === 'startup' && (
            <StartupPortal db={db} updateDb={updateDb} activeTab={activeTab} />
          )}
          {sessionRole === 'mentor' && (
            <MentorPortal db={db} updateDb={updateDb} />
          )}
        </main>
      </div>

      {showSyncModal && (
        <CloudSyncModal
          config={gistConfig}
          setConfig={setGistConfig}
          db={db}
          onReplaceDb={(next) => updateDb(next, false)}
          onClose={() => setShowSyncModal(false)}
          onSyncStatusChange={(status, text) => setSyncState({ status, text })}
        />
      )}
    </div>
  );
}
