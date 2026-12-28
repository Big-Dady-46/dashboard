import React, { useState } from 'react';
import {
  Archive,
  Flag,
  Rocket,
  Save,
  Server,
} from 'lucide-react';
import type { FeatureFlag } from '../types';
import {
  Badge,
  Panel,
  SectionHeader,
  ToggleSwitch,
} from '../components/UI';
import { CustomSelect } from '../components/CustomSelect';

interface SettingsViewProps {
  flags: FeatureFlag[];
  onToggleFlag: (key: string) => void;
  onSaveSettings: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  flags,
  onToggleFlag,
  onSaveSettings,
}) => {
  const [canaryPct, setCanaryPct] = useState(10);
  const [autoRollback, setAutoRollback] = useState(true);
  const [blueGreen, setBlueGreen] = useState(true);
  const [backupSchedule, setBackupSchedule] = useState('02:00 UTC (Daily)');
  const [retentionDays, setRetentionDays] = useState('30');
  const [crossRegion, setCrossRegion] = useState(true);
  const [apiBaseUrl, setApiBaseUrl] = useState('https://control.contentflow.io/v2');
  const [defaultPool, setDefaultPool] = useState('100');
  const [alertEmail, setAlertEmail] = useState('ops-alerts@contentflow.io');
  const [dirty, setDirty] = useState(false);

  const markDirty = () => setDirty(true);

  const handleSave = () => {
    setDirty(false);
    onSaveSettings();
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 08 · Platform Configuration"
        title="Global System Settings"
        subtitle="Manage common feature flags, deployment rollout policies, automated backup schedules, and shared infrastructure configuration."
        actions={
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#222220] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#33332F]"
          >
            <Save className="h-3.5 w-3.5" />
            {dirty ? 'Save Unsaved Changes' : 'Save Configuration'}
          </button>
        }
      />

      {/* Feature Flags */}
      <Panel className="overflow-hidden">
        <div className="flex items-center gap-2 border-b border-black/[0.12] px-5 py-3.5">
          <Flag className="h-4 w-4 text-[#4A3B00]" />
          <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Common Feature Flags</h2>
        </div>
        <div className="grid grid-cols-1 divide-y divide-black/[0.10] md:grid-cols-2 md:divide-x md:divide-y">
          {flags.map((flag) => (
            <div key={flag.key} className="flex items-start justify-between gap-4 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#1C1C1A]">{flag.label}</span>
                  <Badge
                    variant={
                      flag.scope === 'Beta'
                        ? 'warn'
                        : flag.scope === 'Enterprise'
                        ? 'brand'
                        : 'neutral'
                    }
                  >
                    {flag.scope}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#2E2C27]">
                  {flag.description}
                </p>
                <div className="mt-2 font-mono text-[10px] text-[#444038]">
                  key: <span className="text-[#4A3B00]">{flag.key}</span> · rollout{' '}
                  {flag.enabled ? `${flag.rolloutPct}%` : '0%'}
                </div>
              </div>
              <ToggleSwitch
                checked={flag.enabled}
                onChange={() => {
                  onToggleFlag(flag.key);
                  markDirty();
                }}
                label={flag.label}
              />
            </div>
          ))}
        </div>
      </Panel>

      {/* Deployment + Backup Policies */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel className="p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-black/[0.12] pb-3">
            <Rocket className="h-4 w-4 text-[#4A3B00]" />
            <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Deployment Policies</h2>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[#3F3F46]">Canary Rollout Percentage</span>
              <span className="font-mono text-[#4A3B00]">{canaryPct}% of websites</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={canaryPct}
              onChange={(e) => {
                setCanaryPct(Number(e.target.value));
                markDirty();
              }}
              className="w-full accent-[#222220]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="text-xs font-medium text-[#27272A]">Zero-Downtime Blue/Green</div>
              <div className="text-[11px] text-[#444038]">Switch traffic only after health probes pass</div>
            </div>
            <ToggleSwitch
              checked={blueGreen}
              onChange={() => {
                setBlueGreen((v) => !v);
                markDirty();
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="text-xs font-medium text-[#27272A]">Auto-Rollback on 5xx Spike</div>
              <div className="text-[11px] text-[#444038]">Revert automatically if error rate exceeds 2%</div>
            </div>
            <ToggleSwitch
              checked={autoRollback}
              onChange={() => {
                setAutoRollback((v) => !v);
                markDirty();
              }}
            />
          </div>
        </Panel>

        <Panel className="p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-black/[0.12] pb-3">
            <Archive className="h-4 w-4 text-[#1E6B38]" />
            <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Backup Policies</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Schedule</label>
              <CustomSelect
                fullWidth
                value={backupSchedule}
                onChange={(v) => {
                  setBackupSchedule(v);
                  markDirty();
                }}
                options={[
                  { value: '02:00 UTC (Daily)', label: '02:00 UTC (Daily)' },
                  { value: 'Every 6 Hours', label: 'Every 6 Hours' },
                  { value: 'Every 12 Hours', label: 'Every 12 Hours' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
                Retention (Days)
              </label>
              <input
                type="number"
                value={retentionDays}
                onChange={(e) => {
                  setRetentionDays(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <div className="text-xs font-medium text-[#27272A]">Cross-Region S3 Replication</div>
              <div className="text-[11px] text-[#444038]">Encrypt and mirror snapshots to secondary region</div>
            </div>
            <ToggleSwitch
              checked={crossRegion}
              onChange={() => {
                setCrossRegion((v) => !v);
                markDirty();
              }}
            />
          </div>
        </Panel>
      </div>

      {/* Shared System Config */}
      <Panel className="p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-black/[0.12] pb-3">
          <Server className="h-4 w-4 text-[#4A3B00]" />
          <h2 className="font-display text-sm font-medium text-[#1C1C1A]">
            Shared System Configuration
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Control Plane API Base URL
            </label>
            <input
              value={apiBaseUrl}
              onChange={(e) => {
                setApiBaseUrl(e.target.value);
                markDirty();
              }}
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Default DB Pool Size
            </label>
            <input
              type="number"
              value={defaultPool}
              onChange={(e) => {
                setDefaultPool(e.target.value);
                markDirty();
              }}
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Primary Alert Notification Email
            </label>
            <input
              type="email"
              value={alertEmail}
              onChange={(e) => {
                setAlertEmail(e.target.value);
                markDirty();
              }}
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
        </div>
      </Panel>
    </div>
  );
};
