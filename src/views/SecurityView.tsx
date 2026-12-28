import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { AdminUser, AuditLog, SecurityAlert } from '../types';
import {
  Badge,
  Modal,
  Panel,
  SectionHeader,
  StatusDot,
  ToggleSwitch,
} from '../components/UI';
import { CustomSelect } from '../components/CustomSelect';

interface SecurityViewProps {
  admins: AdminUser[];
  auditLogs: AuditLog[];
  alerts: SecurityAlert[];
  onToggleAdminStatus: (id: string) => void;
  onResolveAlert: (id: string) => void;
  onInviteAdmin: (name: string, email: string, role: AdminUser['role']) => void;
}

const rbacRoles: Array<{ role: string; perms: boolean[] }> = [
  { role: 'Owner', perms: [true, true, true, true, true, true] },
  { role: 'Principal Admin', perms: [true, true, true, true, false, true] },
  { role: 'DevOps Admin', perms: [true, true, true, true, false, false] },
  { role: 'Auditor', perms: [true, false, false, false, false, true] },
];
const permCols = [
  'View Fleet',
  'Add / Delete Sites',
  'DB Restore',
  'Deploy & Migrate',
  'Manage Admins',
  'Read Audit Logs',
];

export const SecurityView: React.FC<SecurityViewProps> = ({
  admins,
  auditLogs,
  alerts,
  onToggleAdminStatus,
  onResolveAlert,
  onInviteAdmin,
}) => {
  const [tab, setTab] = useState<'admins' | 'rbac' | 'audit'>('admins');
  const [auditSearch, setAuditSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('DevOps Admin');

  // Interactive RBAC matrix state
  const [rbac, setRbac] = useState(rbacRoles);

  const togglePermission = (roleIdx: number, permIdx: number) => {
    if (rbac[roleIdx].role === 'Owner') return; // Owner always retains full access
    setRbac((prev) =>
      prev.map((r, ri) =>
        ri === roleIdx
          ? { ...r, perms: r.perms.map((p, pi) => (pi === permIdx ? !p : p)) }
          : r
      )
    );
  };

  // Login security policy toggles
  const [enforceMfa, setEnforceMfa] = useState(true);
  const [ssoOnly, setSsoOnly] = useState(false);
  const [ipAllowlist, setIpAllowlist] = useState(true);

  const filteredLogs = auditLogs.filter(
    (l) =>
      !auditSearch.trim() ||
      l.actor.toLowerCase().includes(auditSearch.toLowerCase()) ||
      l.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      l.target.toLowerCase().includes(auditSearch.toLowerCase())
  );

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onInviteAdmin(name.trim(), email.trim(), role);
    setName('');
    setEmail('');
    setInviteOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 06 · Governance & Zero Trust"
        title="Security Management"
        subtitle="Super Admin accounts, RBAC permission matrix, login security policies, audit trails, and suspicious activity monitoring."
        actions={
          <button
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full transition-colors hover:bg-[#33332F]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Invite Super Admin
          </button>
        }
      />

      {/* Suspicious Activity Alerts — Matching Glassy v58 Cards */}
      {alerts.some((a) => !a.resolved) && (
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
          {alerts
            .filter((a) => !a.resolved)
            .map((alert) => (
              <div
                key={alert.id}
                className="glass-card flex flex-col justify-between rounded-[22px] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wider ${
                        alert.severity === 'high'
                          ? 'border-rose-500/25 bg-rose-500/15 text-rose-800'
                          : 'border-[#D9B126]/40 bg-[#F8D55C]/65 text-[#3A2E00]'
                      }`}
                    >
                      <ShieldAlert className="h-3 w-3" />
                      {alert.severity} risk
                    </span>
                    <span className="font-mono text-[10.5px] text-[#444038]">{alert.timestamp}</span>
                  </div>
                  <h3 className="mt-3 text-[13px] font-medium text-[#1C1C1A]">{alert.title}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#2E2C27]">
                    {alert.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-black/[0.10] pt-3">
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-[10.5px] text-[#2E2C27]">
                    {alert.sourceIp}
                  </span>
                  <button
                    onClick={() => onResolveAlert(alert.id)}
                    className="rounded-full bg-[#222220] px-3.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#33332F]"
                  >
                    Acknowledge
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Sub-tabs */}
      <div className="inline-flex rounded-lg border border-black/[0.12] bg-white/45 p-1">
        {(
          [
            { id: 'admins', label: `Super Admins (${admins.length})` },
            { id: 'rbac', label: 'Permissions & Login Security' },
            { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#222220] text-white'
                : 'text-[#2E2C27] hover:text-[#27272A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'admins' && (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">MFA</th>
                  <th className="px-4 py-3">Last Login / IP</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.10]">
                {admins.map((adm) => (
                  <tr key={adm.id} className="transition-colors hover:bg-white/45">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9B126]/40 bg-[#F8D55C]/30 font-display text-xs font-medium text-[#4A3B00]">
                          {adm.avatarInitials}
                        </div>
                        <div>
                          <div className="font-medium text-[#1C1C1A]">{adm.name}</div>
                          <div className="font-mono text-[11px] text-[#444038]">{adm.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={adm.role === 'Owner' ? 'brand' : 'neutral'}>{adm.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {adm.mfaEnabled ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1E6B38]">
                          <KeyRound className="h-3 w-3" /> Enforced
                        </span>
                      ) : (
                        <Badge variant="warn">Missing</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#2E2C27]">
                      <div>
                        {adm.lastLogin} · {adm.location}
                      </div>
                      <div className="text-[10px] text-[#444038]">{adm.lastIp}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={adm.status === 'active' ? 'live' : 'error'}>
                        <StatusDot status={adm.status === 'active' ? 'live' : 'error'} />
                        {adm.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <ToggleSwitch
                        checked={adm.status === 'active'}
                        disabled={adm.role === 'Owner'}
                        onChange={() => onToggleAdminStatus(adm.id)}
                        label={`Toggle access for ${adm.name}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'rbac' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Panel className="overflow-hidden xl:col-span-2">
            <div className="flex items-center justify-between border-b border-black/[0.12] px-5 py-3.5">
              <div>
                <h2 className="font-display text-sm font-medium text-[#1C1C1A]">
                  Role-Based Access Matrix
                </h2>
                <p className="text-[11px] text-[#444038]">Click any cell to toggle permissions (Owner is locked)</p>
              </div>
              <Badge variant="brand">Editable</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                    <th className="whitespace-nowrap px-5 py-3">Role</th>
                    {permCols.map((c) => (
                      <th key={c} className="whitespace-nowrap px-3 py-3 text-center">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.10]">
                  {rbac.map((r, roleIdx) => (
                    <tr key={r.role} className="hover:bg-white/55">
                      <td className="whitespace-nowrap px-5 py-3 font-medium text-[#1C1C1A]">
                        {r.role}
                      </td>
                      {r.perms.map((allowed, permIdx) => {
                        const isOwner = r.role === 'Owner';
                        return (
                          <td key={permIdx} className="px-3 py-3 text-center">
                            <button
                              type="button"
                              disabled={isOwner}
                              onClick={() => togglePermission(roleIdx, permIdx)}
                              title={isOwner ? 'Owner has full access' : `Toggle ${permCols[permIdx]} for ${r.role}`}
                              className={`mx-auto inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-all ${
                                allowed
                                  ? 'border-[#15803D]/30 bg-[#1E6B38]/12 text-[#1E6B38]'
                                  : 'border-black/[0.12] bg-white/45 text-[#444038] hover:border-[#F8D55C]'
                              } ${isOwner ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:scale-105'}`}
                            >
                              {allowed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span className="font-mono text-xs">—</span>}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#4A3B00]" />
              <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Login Security</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#27272A]">Mandatory MFA (TOTP / Passkey)</div>
                  <div className="text-[11px] text-[#444038]">Required for all Super Admin logins</div>
                </div>
                <ToggleSwitch checked={enforceMfa} onChange={() => setEnforceMfa((v) => !v)} />
              </div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#27272A]">Corporate SSO Only</div>
                  <div className="text-[11px] text-[#444038]">Disable password-based sign-in</div>
                </div>
                <ToggleSwitch checked={ssoOnly} onChange={() => setSsoOnly((v) => !v)} />
              </div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#27272A]">Admin IP Allowlist</div>
                  <div className="text-[11px] text-[#444038]">Restrict console to VPN CIDR ranges</div>
                </div>
                <ToggleSwitch checked={ipAllowlist} onChange={() => setIpAllowlist((v) => !v)} />
              </div>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'audit' && (
        <Panel className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-black/[0.12] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Immutable Audit Log</h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#444038]" />
              <input
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filter actor, action, target..."
                className="w-60 rounded-lg border border-black/[0.12] bg-white/80 h-9 pl-8 pr-3.5 text-xs text-[#1C1C1A] placeholder-[#555046] outline-none focus:border-[#222220]"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                  <th className="px-5 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Target Resource</th>
                  <th className="px-4 py-2.5">Severity</th>
                  <th className="px-5 py-2.5 text-right">IP / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.10]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/45">
                    <td className="px-5 py-3">
                      <div className="font-medium text-[#1C1C1A]">{log.actor}</div>
                      <div className="text-[10px] text-[#444038]">{log.role}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#4A3B00]">{log.action}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#3F3F46]">{log.target}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          log.severity === 'critical'
                            ? 'error'
                            : log.severity === 'warning'
                            ? 'warn'
                            : 'info'
                        }
                      >
                        {log.severity}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[11px] text-[#2E2C27]">
                      <div>{log.timestamp}</div>
                      <div className="text-[10px] text-[#444038]">{log.ip}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* Invite Admin Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Super Admin"
        subtitle="Grants scoped access to the Master ContentFlow control plane."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bilal Ahmed"
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bilal@contentflow.io"
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Role</label>
            <CustomSelect
              fullWidth
              value={role}
              onChange={(v) => setRole(v as AdminUser['role'])}
              options={[
                { value: 'Principal Admin', label: 'Principal Admin' },
                { value: 'DevOps Admin', label: 'DevOps Admin' },
                { value: 'Auditor', label: 'Auditor' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-lg border border-black/[0.12] px-3.5 py-2 text-xs text-[#3F3F46] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full hover:bg-[#33332F]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Send Invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
