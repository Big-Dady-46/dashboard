import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Database,
  Globe,
  Info,
  Menu,
  Search,
  Server,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  AdminUser,
  ApiErrorLog,
  AuditLog,
  BackupSnapshot,
  DbEngine,
  FailedJob,
  FeatureFlag,
  MigrationRecord,
  NavSection,
  PlanTier,
  RegionCode,
  ReleaseRecord,
  SecurityAlert,
  StreamLogLine,
  ToastItem,
  Website,
} from './types';
import {
  INITIAL_ADMINS,
  INITIAL_API_ERRORS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS,
  INITIAL_FAILED_JOBS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_LOG_STREAM,
  INITIAL_MIGRATIONS,
  INITIAL_RELEASES,
  INITIAL_SECURITY_ALERTS,
  INITIAL_WEBSITES,
  MASTER_VERSION,
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { Badge, Drawer, ProgressBar, StatusDot } from './components/UI';
import { CustomSelect } from './components/CustomSelect';
import { OverviewView } from './views/OverviewView';
import { WebsitesView } from './views/WebsitesView';
import { DatabasesView } from './views/DatabasesView';
import { VersionsView } from './views/VersionsView';
import { MigrationsView } from './views/MigrationsView';
import { SecurityView } from './views/SecurityView';
import { MonitoringView } from './views/MonitoringView';
import { SettingsView } from './views/SettingsView';

const sectionLabels: Record<NavSection, string> = {
  overview: 'Dashboard Overview',
  websites: 'Website Management',
  databases: 'Database Management',
  versions: 'Code & Version Management',
  migrations: 'Database Migrations',
  security: 'Security Management',
  monitoring: 'Monitoring & Error Logs',
  settings: 'Global System Settings',
};

export function App() {
  const [active, setActive] = useState<NavSection>('overview');
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [active]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [websites, setWebsites] = useState<Website[]>(INITIAL_WEBSITES);
  const [backups, setBackups] = useState<BackupSnapshot[]>(INITIAL_BACKUPS);
  const [releases, setReleases] = useState<ReleaseRecord[]>(INITIAL_RELEASES);
  const [migrations, setMigrations] = useState<MigrationRecord[]>(INITIAL_MIGRATIONS);
  const [admins, setAdmins] = useState<AdminUser[]>(INITIAL_ADMINS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(INITIAL_SECURITY_ALERTS);
  const [apiErrors] = useState<ApiErrorLog[]>(INITIAL_API_ERRORS);
  const [failedJobs, setFailedJobs] = useState<FailedJob[]>(INITIAL_FAILED_JOBS);
  const [logStream, setLogStream] = useState<StreamLogLine[]>(INITIAL_LOG_STREAM);
  const [flags, setFlags] = useState<FeatureFlag[]>(INITIAL_FEATURE_FLAGS);

  const [selectedSite, setSelectedSite] = useState<Website | null>(null);
  const [editingSite, setEditingSite] = useState(false);
  const [editName, setEditName] = useState('');
  const [editOwner, setEditOwner] = useState('');
  const [editPlan, setEditPlan] = useState<PlanTier>('Growth');
  const [editRegion, setEditRegion] = useState<RegionCode>('us-east-1');
  const [addSiteModalOpen, setAddSiteModalOpen] = useState(false);

  const openEditSite = (site: Website) => {
    setEditName(site.name);
    setEditOwner(site.ownerEmail);
    setEditPlan(site.plan);
    setEditRegion(site.region);
    setEditingSite(true);
  };

  const handleSaveSiteDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSite || !editName.trim()) return;
    const updated: Website = {
      ...selectedSite,
      name: editName.trim(),
      ownerEmail: editOwner.trim() || selectedSite.ownerEmail,
      plan: editPlan,
      region: editRegion,
    };
    setWebsites((prev) => prev.map((w) => (w.id === selectedSite.id ? updated : w)));
    setSelectedSite(updated);
    setEditingSite(false);
    appendAudit('site.update_details', `${updated.name} (${updated.domain})`, 'info');
    pushToast('Website details updated', `${updated.name} saved cleanly.`);
  };
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [migrationModalOpen, setMigrationModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (title: string, description?: string, type: ToastItem['type'] = 'success') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const appendAudit = useCallback(
    (action: string, target: string, severity: AuditLog['severity'] = 'info') => {
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}`,
          actor: 'Hassan Raza',
          role: 'Owner',
          action,
          target,
          ip: '103.217.176.42',
          timestamp: 'Just now',
          severity,
        },
        ...prev,
      ]);
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const badges = useMemo(() => {
    const dbIssues = websites.filter((w) => w.dbHealth !== 'healthy').length;
    const failedMigrations =
      migrations[0]?.results.filter((r) => r.status === 'failed').length || 0;
    const securityAlerts = alerts.filter((a) => !a.resolved).length;
    const activeErrors = failedJobs.filter((j) => j.status === 'failed').length;
    return {
      websites: websites.length,
      dbIssues,
      failedMigrations,
      securityAlerts,
      activeErrors,
    };
  }, [websites, migrations, alerts, failedJobs]);

  const handleToggleSiteStatus = (id: string) => {
    setWebsites((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const nextStatus = w.status === 'active' ? 'inactive' : 'active';
        appendAudit(
          nextStatus === 'active' ? 'site.activate' : 'site.deactivate',
          w.domain,
          nextStatus === 'inactive' ? 'warning' : 'info'
        );
        pushToast(
          `${w.name} ${nextStatus === 'active' ? 'activated' : 'deactivated'}`,
          `${w.domain} status updated.`,
          nextStatus === 'active' ? 'success' : 'warning'
        );
        return {
          ...w,
          status: nextStatus,
          latencyMs: nextStatus === 'active' ? 38 : 0,
          uptime: nextStatus === 'active' ? 99.95 : 0,
          dbConnections: nextStatus === 'active' ? 18 : 0,
        };
      })
    );
  };

  const handleDeleteSite = (id: string) => {
    const site = websites.find((w) => w.id === id);
    if (!site) return;
    setWebsites((prev) => prev.filter((w) => w.id !== id));
    if (selectedSite?.id === id) setSelectedSite(null);
    appendAudit('site.delete', `${site.domain} (${site.dbName})`, 'critical');
    pushToast('Website deleted', `${site.name} and its DB were removed.`, 'error');
  };

  const handleConnectDomain = (id: string, domain: string) => {
    setWebsites((prev) =>
      prev.map((w) => (w.id === id ? { ...w, domain, domainVerified: true } : w))
    );
    appendAudit('domain.dns_verified', domain, 'info');
    pushToast('Domain verified & connected', `TLS certificate provisioned for ${domain}.`);
  };

  const handleAddSite = (payload: {
    name: string;
    domain: string;
    region: RegionCode;
    plan: PlanTier;
    dbEngine: DbEngine;
    ownerEmail: string;
  }) => {
    const idx = websites.length + 1;
    const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newSite: Website = {
      id: `site-${Date.now()}`,
      name: payload.name,
      slug,
      domain: payload.domain,
      domainVerified: true,
      status: 'active',
      version: MASTER_VERSION,
      region: payload.region,
      plan: payload.plan,
      uptime: 100,
      latencyMs: 29,
      requests24h: 120,
      errors24h: 0,
      ownerEmail: payload.ownerEmail,
      createdAt: '2026-12-26',
      lastDeployedAt: 'Just now',
      dbName: `mcf_${slug.replace(/-/g, '_').slice(0, 18)}_${idx}`,
      dbEngine: payload.dbEngine,
      dbHealth: 'healthy',
      dbConnections: 4,
      dbMaxConnections: payload.plan === 'Enterprise' ? 200 : payload.plan === 'Growth' ? 100 : 50,
      dbStorageGb: 0.4,
      dbQuotaGb: payload.plan === 'Enterprise' ? 100 : payload.plan === 'Growth' ? 40 : 15,
      dbLatencyMs: 4,
      lastBackupAt: 'Scheduled',
      backupCount: 0,
    };
    setWebsites((prev) => [newSite, ...prev]);
    appendAudit('site.provision', `${newSite.domain} → ${newSite.dbName}`, 'info');
    pushToast(
      `Provisioned ${newSite.name}`,
      `Isolated DB ${newSite.dbName} (${newSite.dbEngine}) ready.`
    );
  };

  const handleCreateBackup = (site: Website) => {
    const snap: BackupSnapshot = {
      id: `bkp-${Math.floor(905 + Math.random() * 80)}`,
      siteId: site.id,
      siteName: site.name,
      dbName: site.dbName,
      sizeMb: Math.round(site.dbStorageGb * 1024),
      type: 'Manual',
      createdAt: 'Just now',
      status: 'verified',
      region: site.region,
    };
    setBackups((prev) => [snap, ...prev]);
    setWebsites((prev) =>
      prev.map((w) =>
        w.id === site.id ? { ...w, lastBackupAt: 'Just now', backupCount: w.backupCount + 1 } : w
      )
    );
    appendAudit('backup.manual_create', site.dbName, 'info');
    pushToast('Snapshot verified', `Created ${snap.id} for ${site.dbName}.`);
  };

  const handleRestoreBackup = (backup: BackupSnapshot) => {
    appendAudit('backup.restore', `${backup.id} → ${backup.dbName}`, 'warning');
    pushToast(
      'Database restore initiated',
      `${backup.dbName} restored to snapshot ${backup.id}.`,
      'info'
    );
  };

  const handleHealthCheckAll = () => {
    pushToast(
      'Cluster health check complete',
      `${websites.filter((w) => w.dbHealth === 'healthy').length}/${websites.length} isolated pools healthy.`
    );
  };

  const handleDeploySite = (siteId: string, version: string) => {
    const site = websites.find((w) => w.id === siteId);
    if (!site) return;
    setWebsites((prev) =>
      prev.map((w) => (w.id === siteId ? { ...w, version, lastDeployedAt: 'Just now' } : w))
    );
    appendAudit('release.deploy_site', `${site.domain} → ${version}`, 'info');
    pushToast(`Deployed ${version}`, `${site.name} is now running ${version}.`);
  };

  const handleDeployReleaseAll = (version: string, title: string, channel: 'stable' | 'hotfix') => {
    const newRel: ReleaseRecord = {
      id: `rel-${Date.now()}`,
      version,
      commitHash: Math.random().toString(16).slice(2, 9),
      channel,
      title,
      notes: ['Rolled out via zero-downtime blue/green pipeline across all active sites'],
      releasedAt: 'Just now',
      author: 'Hassan Raza',
      sitesCount: websites.length,
    };
    setReleases((prev) => [newRel, ...prev]);
    setWebsites((prev) => prev.map((w) => ({ ...w, version, lastDeployedAt: 'Just now' })));
    appendAudit('release.deploy_global', `${version} → ${websites.length} websites`, 'info');
    pushToast(`Fleet deployed to ${version}`, `All ${websites.length} websites synced.`);
  };

  const handleRetryMigrationSite = (migrationId: string, siteId: string) => {
    setMigrations((prev) =>
      prev.map((m) =>
        m.id !== migrationId
          ? m
          : {
              ...m,
              results: m.results.map((r) =>
                r.siteId === siteId ? { ...r, status: 'running', errorMessage: undefined } : r
              ),
            }
      )
    );
    setTimeout(() => {
      setMigrations((prev) =>
        prev.map((m) =>
          m.id !== migrationId
            ? m
            : {
                ...m,
                results: m.results.map((r) =>
                  r.siteId === siteId
                    ? { ...r, status: 'completed', durationMs: 642, errorMessage: undefined }
                    : r
                ),
              }
        )
      );
      pushToast('Migration retry succeeded', 'Site schema is now up to date.');
    }, 900);
  };

  const handleRetryAllFailed = (migrationId: string) => {
    setMigrations((prev) =>
      prev.map((m) =>
        m.id !== migrationId
          ? m
          : {
              ...m,
              results: m.results.map((r) =>
                r.status === 'failed' ? { ...r, status: 'running', errorMessage: undefined } : r
              ),
            }
      )
    );
    appendAudit('migration.retry_failed', migrationId, 'warning');
    setTimeout(() => {
      setMigrations((prev) =>
        prev.map((m) =>
          m.id !== migrationId
            ? m
            : {
                ...m,
                results: m.results.map((r) =>
                  r.status === 'running'
                    ? { ...r, status: 'completed', durationMs: 718, errorMessage: undefined }
                    : r
                ),
              }
        )
      );
      pushToast('All failed migrations resolved', '100% of tenant databases are now synced.');
    }, 1100);
  };

  const handleReleaseMigration = (name: string, filename: string, sql: string) => {
    const newMig: MigrationRecord = {
      id: `mig-${Date.now()}`,
      name,
      filename,
      version: MASTER_VERSION,
      sqlPreview: sql,
      releasedAt: 'Just now',
      author: 'Hassan Raza',
      results: websites.map((s, idx) => ({
        siteId: s.id,
        siteName: s.name,
        domain: s.domain,
        dbName: s.dbName,
        status: idx === 10 ? 'failed' : 'completed',
        durationMs: 220 + ((idx * 55) % 800),
        errorMessage:
          idx === 10 ? 'ERROR 57014: lock timeout while acquiring table lock' : undefined,
      })),
    };
    setMigrations((prev) => [newMig, ...prev]);
    appendAudit('migration.release', filename, 'warning');
    pushToast(
      'Migration executed across fleet',
      `${websites.length - 1}/${websites.length} succeeded, 1 retryable.`,
      'info'
    );
  };

  const handleToggleAdminStatus = (id: string) => {
    setAdmins((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'active' ? 'suspended' : 'active' } : a
      )
    );
    pushToast('Admin access updated', 'Session tokens rotated immediately.', 'info');
  };

  const handleResolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
    pushToast('Security alert acknowledged', 'Logged in audit trail.');
  };

  const handleInviteAdmin = (name: string, email: string, role: AdminUser['role']) => {
    const initials = name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    setAdmins((prev) => [
      ...prev,
      {
        id: `adm-${Date.now()}`,
        name,
        email,
        role,
        mfaEnabled: false,
        status: 'active',
        lastLogin: 'Invite sent',
        lastIp: '—',
        location: 'Pending',
        avatarInitials: initials,
      },
    ]);
    appendAudit('admin.invite', `${email} (${role})`, 'warning');
    pushToast('Invitation sent', `${email} invited as ${role}.`);
  };

  const handleRetryJob = (id: string) => {
    setFailedJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: 'retrying' } : j)));
    setTimeout(() => {
      setFailedJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: 'resolved' } : j)));
      pushToast('Background job completed', 'Queue worker finished retry cleanly.');
    }, 850);
  };

  const handleToggleFlag = (key: string) => {
    setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-canvas font-normal text-[#111111]">
      <Sidebar
        active={active}
        onSelect={setActive}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        badges={badges}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar — Crisp White + Black + Orange #F47A1F */}
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between border-b border-borderSoft bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-xl border border-borderSoft p-2 text-ink-secondary hover:bg-subtle lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden items-center gap-2 text-xs sm:flex">
              <span className="text-ink-muted">Master ContentFlow</span>
              <span className="text-borderStrong">/</span>
              <span className="font-medium text-[#111111]">{sectionLabels[active]}</span>
            </div>
            {badges.failedMigrations > 0 || badges.dbIssues > 0 ? (
              <button
                type="button"
                onClick={() => setActive(badges.failedMigrations > 0 ? 'migrations' : 'databases')}
                className="hidden items-center gap-1.5 rounded-full border border-[#F47A1F]/40 bg-[#FFF3E8] px-2.5 py-0.5 text-[11px] font-medium text-[#B8500B] transition-colors hover:bg-[#FDE4CE] xl:inline-flex"
              >
                <StatusDot status="warn" pulse />
                {badges.failedMigrations + badges.dbIssues} Alerts Active
              </button>
            ) : (
              <div className="hidden items-center gap-1.5 rounded-full border border-[#15803D]/35 bg-[#15803D]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#14532D] xl:inline-flex">
                <StatusDot status="live" pulse />
                All Systems Operational
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2.5 rounded-xl border border-borderSoft bg-canvas px-3 py-1.5 text-xs text-ink-secondary transition-colors hover:border-[#F47A1F] hover:text-[#111111] sm:w-64"
            >
              <Search className="h-3.5 w-3.5 text-ink-muted" />
              <span className="hidden flex-1 text-left sm:inline">Search websites, actions...</span>
              <kbd className="hidden rounded-md border border-borderSoft bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
                ⌘K
              </kbd>
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-xl border border-borderSoft bg-canvas p-2 text-ink-secondary transition-colors hover:border-[#111111] hover:text-[#111111]"
              >
                <Bell className="h-4 w-4" />
                {(badges.failedMigrations > 0 || badges.securityAlerts > 0) && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F47A1F]" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-softModal animate-slide-up">
                  <div className="flex items-center justify-between border-b border-borderSoft px-4 py-3">
                    <span className="text-xs font-medium text-[#111111]">Notifications</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-ink-muted hover:text-[#111111]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="divide-y divide-borderSoft">
                    {badges.failedMigrations > 0 && (
                      <button
                        onClick={() => {
                          setActive('migrations');
                          setNotifOpen(false);
                        }}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#FFF3E8]/60"
                      >
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <div className="text-xs font-medium text-[#111111]">
                            {badges.failedMigrations} migration failures
                          </div>
                          <div className="text-[11px] text-ink-secondary">
                            Click to inspect error logs and retry
                          </div>
                        </div>
                      </button>
                    )}
                    {alerts
                      .filter((a) => !a.resolved)
                      .slice(0, 2)
                      .map((a) => (
                        <button
                          key={a.id}
                          onClick={() => {
                            setActive('security');
                            setNotifOpen(false);
                          }}
                          className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#FFF3E8]/60"
                        >
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F47A1F]" />
                          <div>
                            <div className="text-xs font-medium text-[#111111]">{a.title}</div>
                            <div className="text-[11px] text-ink-muted">{a.timestamp}</div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main ref={mainRef} className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto w-full max-w-[1400px]">
            {active === 'overview' && (
              <OverviewView
                websites={websites}
                migrations={migrations}
                apiErrors={apiErrors}
                auditLogs={auditLogs}
                onNavigate={setActive}
                onOpenAddSite={() => {
                  setActive('websites');
                  setAddSiteModalOpen(true);
                }}
                onSelectSite={setSelectedSite}
              />
            )}

            {active === 'websites' && (
              <WebsitesView
                websites={websites}
                onToggleStatus={handleToggleSiteStatus}
                onDeleteSite={handleDeleteSite}
                onConnectDomain={handleConnectDomain}
                onSelectSite={setSelectedSite}
                addModalOpen={addSiteModalOpen}
                onOpenAddModal={() => setAddSiteModalOpen(true)}
                onCloseAddModal={() => setAddSiteModalOpen(false)}
                onAddSite={handleAddSite}
              />
            )}

            {active === 'databases' && (
              <DatabasesView
                websites={websites}
                backups={backups}
                onCreateBackup={handleCreateBackup}
                onRestoreBackup={handleRestoreBackup}
                onHealthCheckAll={handleHealthCheckAll}
              />
            )}

            {active === 'versions' && (
              <VersionsView
                websites={websites}
                releases={releases}
                onDeploySite={handleDeploySite}
                onDeployReleaseAll={handleDeployReleaseAll}
                deployModalOpen={deployModalOpen}
                onOpenDeployModal={() => setDeployModalOpen(true)}
                onCloseDeployModal={() => setDeployModalOpen(false)}
              />
            )}

            {active === 'migrations' && (
              <MigrationsView
                migrations={migrations}
                onRetrySite={handleRetryMigrationSite}
                onRetryAllFailed={handleRetryAllFailed}
                onReleaseMigration={handleReleaseMigration}
                modalOpen={migrationModalOpen}
                onOpenModal={() => setMigrationModalOpen(true)}
                onCloseModal={() => setMigrationModalOpen(false)}
              />
            )}

            {active === 'security' && (
              <SecurityView
                admins={admins}
                auditLogs={auditLogs}
                alerts={alerts}
                onToggleAdminStatus={handleToggleAdminStatus}
                onResolveAlert={handleResolveAlert}
                onInviteAdmin={handleInviteAdmin}
              />
            )}

            {active === 'monitoring' && (
              <MonitoringView
                websites={websites}
                apiErrors={apiErrors}
                failedJobs={failedJobs}
                logStream={logStream}
                onRetryJob={handleRetryJob}
                onClearLogs={() => setLogStream([])}
              />
            )}

            {active === 'settings' && (
              <SettingsView
                flags={flags}
                onToggleFlag={handleToggleFlag}
                onSaveSettings={() => {
                  appendAudit('settings.update', 'global_system_config', 'info');
                  pushToast(
                    'System configuration saved',
                    'Updated policies applied across all control nodes.'
                  );
                }}
              />
            )}
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setActive}
        websites={websites}
        onQuickAction={(action) => {
          if (action === 'add-site') {
            setActive('websites');
            setAddSiteModalOpen(true);
          } else if (action === 'run-migration') {
            setActive('migrations');
            setMigrationModalOpen(true);
          } else {
            setActive('versions');
            setDeployModalOpen(true);
          }
        }}
      />

      <Drawer
        open={!!selectedSite}
        onClose={() => {
          setSelectedSite(null);
          setEditingSite(false);
        }}
        title={selectedSite?.name || ''}
        subtitle={selectedSite?.domain}
      >
        {selectedSite && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={selectedSite.status === 'active' ? 'live' : 'neutral'}>
                <StatusDot status={selectedSite.status === 'active' ? 'live' : 'muted'} />
                {selectedSite.status}
              </Badge>
              <Badge variant="info">{selectedSite.plan}</Badge>
              <Badge variant={selectedSite.version === MASTER_VERSION ? 'brand' : 'warn'}>
                {selectedSite.version}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-borderSoft bg-canvas p-3.5">
                <div className="text-[11px] font-normal text-ink-muted">Uptime</div>
                <div className="mt-1 font-display text-xl font-semibold text-[#111111]">
                  {selectedSite.status === 'inactive' ? '—' : `${selectedSite.uptime}%`}
                </div>
              </div>
              <div className="rounded-xl border border-borderSoft bg-canvas p-3.5">
                <div className="text-[11px] font-normal text-ink-muted">Latency</div>
                <div className="mt-1 font-display text-xl font-semibold text-[#111111]">
                  {selectedSite.status === 'inactive' ? '—' : `${selectedSite.latencyMs}ms`}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-borderSoft bg-canvas p-4 text-xs">
              <div className="flex items-center gap-2 text-xs font-medium text-[#111111]">
                <Database className="h-4 w-4 text-[#F47A1F]" />
                Isolated Database Instance
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Name</span>
                <span className="text-[#111111]">{selectedSite.dbName}</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Engine</span>
                <span className="text-[#111111]">{selectedSite.dbEngine}</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-ink-muted">Connections</span>
                <span className="text-[#111111]">
                  {selectedSite.dbConnections}/{selectedSite.dbMaxConnections}
                </span>
              </div>
              <ProgressBar
                value={selectedSite.dbConnections}
                max={selectedSite.dbMaxConnections}
                color={
                  selectedSite.dbHealth === 'critical'
                    ? 'error'
                    : selectedSite.dbHealth === 'warning'
                    ? 'warn'
                    : 'live'
                }
              />
              <div className="flex justify-between pt-1 font-mono text-[11px]">
                <span className="text-ink-muted">Storage</span>
                <span className="text-[#111111]">
                  {selectedSite.dbStorageGb}/{selectedSite.dbQuotaGb} GB
                </span>
              </div>
              <ProgressBar value={selectedSite.dbStorageGb} max={selectedSite.dbQuotaGb} color="brand" />
            </div>

            <div className="space-y-2 rounded-2xl border border-borderSoft bg-canvas p-4 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-[#111111]">
                  <Globe className="h-4 w-4 text-[#111111]" />
                  Tenant Metadata
                </div>
                {!editingSite && (
                  <button
                    type="button"
                    onClick={() => openEditSite(selectedSite)}
                    className="rounded-lg border border-borderSoft bg-white px-2.5 py-1 text-[11px] font-medium text-[#111111] hover:border-[#F47A1F] hover:text-[#F47A1F]"
                  >
                    Edit Details
                  </button>
                )}
              </div>

              {editingSite ? (
                <form onSubmit={handleSaveSiteDetails} className="space-y-3 pt-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-ink-muted">Website Name</label>
                    <input
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-9 w-full rounded-xl border border-borderSoft bg-white px-3 text-xs text-[#111111] outline-none focus:border-[#F47A1F]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-ink-muted">Owner Email</label>
                    <input
                      type="email"
                      required
                      value={editOwner}
                      onChange={(e) => setEditOwner(e.target.value)}
                      className="h-9 w-full rounded-xl border border-borderSoft bg-white px-3 font-mono text-xs text-[#111111] outline-none focus:border-[#F47A1F]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] text-ink-muted">Plan</label>
                      <CustomSelect
                        fullWidth
                        value={editPlan}
                        onChange={(v) => setEditPlan(v as PlanTier)}
                        options={[
                          { value: 'Enterprise', label: 'Enterprise' },
                          { value: 'Growth', label: 'Growth' },
                          { value: 'Standard', label: 'Standard' },
                        ]}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-ink-muted">Region</label>
                      <CustomSelect
                        fullWidth
                        value={editRegion}
                        onChange={(v) => setEditRegion(v as RegionCode)}
                        options={[
                          { value: 'us-east-1', label: 'us-east-1' },
                          { value: 'eu-central-1', label: 'eu-central-1' },
                          { value: 'ap-south-1', label: 'ap-south-1' },
                          { value: 'me-central-1', label: 'me-central-1' },
                        ]}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingSite(false)}
                      className="rounded-lg border border-borderSoft bg-white px-3 py-1.5 text-[11px] text-ink-secondary hover:bg-subtle"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#F47A1F] px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#DC6A14]"
                    >
                      Save Details
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink-muted">Owner</span>
                    <span className="font-mono text-[#111111]">{selectedSite.ownerEmail}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink-muted">Region</span>
                    <span className="font-mono text-[#111111]">{selectedSite.region}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink-muted">Last Deploy</span>
                    <span className="font-mono text-[#111111]">{selectedSite.lastDeployedAt}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink-muted">Created</span>
                    <span className="font-mono text-[#111111]">{selectedSite.createdAt}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => handleCreateBackup(selectedSite)}
                className="flex-1 rounded-xl border border-[#111111] bg-white py-2.5 text-xs font-medium text-[#111111] hover:bg-subtle"
              >
                Create Snapshot
              </button>
              <button
                onClick={() => {
                  handleDeploySite(selectedSite.id, MASTER_VERSION);
                  setSelectedSite((prev) =>
                    prev ? { ...prev, version: MASTER_VERSION, lastDeployedAt: 'Just now' } : null
                  );
                }}
                className="flex-1 rounded-xl bg-[#F47A1F] py-2.5 text-xs font-medium text-white hover:bg-[#DC6A14]"
              >
                Sync to {MASTER_VERSION}
              </button>
            </div>
          </div>
        )}
      </Drawer>

      <div className="fixed bottom-4 right-4 z-[70] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-start gap-2.5 rounded-2xl border border-borderSoft bg-white p-3.5 shadow-softModal animate-slide-up"
          >
            <span className="mt-0.5 shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              ) : toast.type === 'error' ? (
                <ShieldAlert className="h-4 w-4 text-red-600" />
              ) : toast.type === 'warning' ? (
                <Server className="h-4 w-4 text-[#F47A1F]" />
              ) : (
                <Info className="h-4 w-4 text-[#111111]" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[#111111]">{toast.title}</div>
              {toast.description && (
                <div className="mt-0.5 text-[11px] font-normal text-ink-secondary">
                  {toast.description}
                </div>
              )}
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-ink-muted hover:text-[#111111]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
