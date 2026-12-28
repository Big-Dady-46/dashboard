export type NavSection =
  | 'overview'
  | 'websites'
  | 'databases'
  | 'versions'
  | 'migrations'
  | 'security'
  | 'monitoring'
  | 'settings';

export type SiteStatus = 'active' | 'inactive' | 'degraded';
export type DbEngine = 'PostgreSQL 16' | 'MySQL 8.4';
export type DbHealth = 'healthy' | 'warning' | 'critical';
export type PlanTier = 'Enterprise' | 'Growth' | 'Standard';
export type RegionCode = 'us-east-1' | 'eu-central-1' | 'ap-south-1' | 'me-central-1';

export interface Website {
  id: string;
  name: string;
  slug: string;
  domain: string;
  domainVerified: boolean;
  status: SiteStatus;
  version: string;
  region: RegionCode;
  plan: PlanTier;
  uptime: number;
  latencyMs: number;
  requests24h: number;
  errors24h: number;
  ownerEmail: string;
  createdAt: string;
  lastDeployedAt: string;
  // Isolated DB details
  dbName: string;
  dbEngine: DbEngine;
  dbHealth: DbHealth;
  dbConnections: number;
  dbMaxConnections: number;
  dbStorageGb: number;
  dbQuotaGb: number;
  dbLatencyMs: number;
  lastBackupAt: string;
  backupCount: number;
}

export interface BackupSnapshot {
  id: string;
  siteId: string;
  siteName: string;
  dbName: string;
  sizeMb: number;
  type: 'Automated' | 'Manual' | 'Pre-Migration';
  createdAt: string;
  status: 'verified' | 'restoring';
  region: RegionCode;
}

export interface ReleaseRecord {
  id: string;
  version: string;
  commitHash: string;
  channel: 'stable' | 'hotfix' | 'canary' | 'rollback';
  title: string;
  notes: string[];
  releasedAt: string;
  author: string;
  sitesCount: number;
}

export interface MigrationSiteResult {
  siteId: string;
  siteName: string;
  domain: string;
  dbName: string;
  status: 'completed' | 'failed' | 'running' | 'pending';
  durationMs: number;
  errorMessage?: string;
}

export interface MigrationRecord {
  id: string;
  name: string;
  filename: string;
  version: string;
  sqlPreview: string;
  releasedAt: string;
  author: string;
  results: MigrationSiteResult[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Principal Admin' | 'DevOps Admin' | 'Auditor';
  mfaEnabled: boolean;
  status: 'active' | 'suspended';
  lastLogin: string;
  lastIp: string;
  location: string;
  avatarInitials: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  ip: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SecurityAlert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  sourceIp: string;
  timestamp: string;
  resolved: boolean;
}

export interface ApiErrorLog {
  id: string;
  timestamp: string;
  siteName: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  statusCode: number;
  message: string;
  count: number;
}

export interface FailedJob {
  id: string;
  queue: string;
  jobName: string;
  siteName: string;
  attempts: number;
  lastError: string;
  failedAt: string;
  status: 'failed' | 'retrying' | 'resolved';
}

export interface StreamLogLine {
  id: string;
  time: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  service: string;
  message: string;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  rolloutPct: number;
  scope: 'Global' | 'Enterprise' | 'Beta';
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
