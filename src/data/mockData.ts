import type {
  AdminUser,
  ApiErrorLog,
  AuditLog,
  BackupSnapshot,
  DbEngine,
  FailedJob,
  FeatureFlag,
  MigrationRecord,
  PlanTier,
  RegionCode,
  ReleaseRecord,
  SecurityAlert,
  StreamLogLine,
  Website,
} from '../types';

export const MASTER_VERSION = 'v4.12.0';

const siteSeeds: Array<{ name: string; domain: string; region: RegionCode; plan: PlanTier; engine: DbEngine }> = [
  { name: 'Aurora Daily', domain: 'auroradaily.com', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Northstar Commerce', domain: 'northstarshop.io', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Kinetix Journal', domain: 'kinetixjournal.org', region: 'us-east-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Saffron Kitchen', domain: 'saffronkitchen.co', region: 'ap-south-1', plan: 'Growth', engine: 'MySQL 8.4' },
  { name: 'Meridian Health', domain: 'meridianhealth.care', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'PulseTech Media', domain: 'pulsetechmedia.com', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Atlas Logistics', domain: 'atlaslogistics.net', region: 'me-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Velvet Studio', domain: 'velvetstudio.design', region: 'eu-central-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Indus Ventures', domain: 'indusventures.vc', region: 'ap-south-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Helios Energy', domain: 'heliosenergy.green', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Civic Pulse', domain: 'civicpulse.news', region: 'us-east-1', plan: 'Growth', engine: 'MySQL 8.4' },
  { name: 'Driftwood Travel', domain: 'driftwoodtravel.com', region: 'ap-south-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Cobalt Labs', domain: 'cobaltlabs.ai', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Crescent Finance', domain: 'crescentfin.ae', region: 'me-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Harbor Realty', domain: 'harborrealty.co', region: 'us-east-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Monsoon Press', domain: 'monsoonpress.pk', region: 'ap-south-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Solstice Beauty', domain: 'solsticebeauty.shop', region: 'eu-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Quarry Architecture', domain: 'quarryarch.studio', region: 'eu-central-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Breeze Mobility', domain: 'breezemobility.io', region: 'me-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Lumen Academy', domain: 'lumenacademy.edu', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Redwood Legal', domain: 'redwoodlegal.law', region: 'us-east-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Zephyr Cloud', domain: 'zephyrcloud.dev', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Bazaar Direct', domain: 'bazaardirect.store', region: 'ap-south-1', plan: 'Growth', engine: 'MySQL 8.4' },
  { name: 'Oasis Hospitality', domain: 'oasishotels.ae', region: 'me-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Beacon NonProfit', domain: 'beaconimpact.org', region: 'us-east-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Vanguard Auto', domain: 'vanguardauto.de', region: 'eu-central-1', plan: 'Growth', engine: 'MySQL 8.4' },
  { name: 'Nimbus Weather', domain: 'nimbusweather.app', region: 'us-east-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Karachi Chronicle', domain: 'karachichronicle.pk', region: 'ap-south-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Pinecone Analytics', domain: 'pineconedata.io', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Mirage Events', domain: 'mirageevents.me', region: 'me-central-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Foundry Works', domain: 'foundryworks.co', region: 'eu-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Sterling Watches', domain: 'sterlingwatches.ch', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Terra Agritech', domain: 'terraagritech.in', region: 'ap-south-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Orbit Gaming', domain: 'orbitgaming.gg', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Silk Route Goods', domain: 'silkroutegoods.com', region: 'me-central-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Nordic Interiors', domain: 'nordicinteriors.se', region: 'eu-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Apex Fitness', domain: 'apexfitness.club', region: 'us-east-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Deccan Heraldry', domain: 'deccanheraldry.in', region: 'ap-south-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Vertex Robotics', domain: 'vertexrobotics.ai', region: 'us-east-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Dune Collective', domain: 'dunecollective.ae', region: 'me-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Cascade Books', domain: 'cascadebooks.co', region: 'us-east-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Alpine Outdoor', domain: 'alpineoutdoor.at', region: 'eu-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Cinder Roasters', domain: 'cinderroasters.com', region: 'us-east-1', plan: 'Standard', engine: 'PostgreSQL 16' },
  { name: 'Pearl Dental', domain: 'pearldental.clinic', region: 'me-central-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Synthwave Audio', domain: 'synthwaveaudio.io', region: 'eu-central-1', plan: 'Growth', engine: 'PostgreSQL 16' },
  { name: 'Horizon Aviation', domain: 'horizonaviation.aero', region: 'me-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Grove Organics', domain: 'groveorganics.shop', region: 'ap-south-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Stratos Telecom', domain: 'stratostelecom.net', region: 'eu-central-1', plan: 'Enterprise', engine: 'PostgreSQL 16' },
  { name: 'Ember Legacy Blog', domain: 'emberlegacy.org', region: 'us-east-1', plan: 'Standard', engine: 'MySQL 8.4' },
  { name: 'Old Harbor Archive', domain: 'oldharbor-archive.net', region: 'eu-central-1', plan: 'Standard', engine: 'MySQL 8.4' },
];

export const INITIAL_WEBSITES: Website[] = siteSeeds.map((seed, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  const slug = seed.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const isInactive = idx >= 48; // Exactly 48 active, 2 inactive => 50 total
  const isWarningDb = idx === 10 || idx === 22;
  const isCriticalDb = idx === 33;
  const isOutdated = idx === 11 || idx === 15 || idx === 29 || idx === 44;

  const dbMax = seed.plan === 'Enterprise' ? 200 : seed.plan === 'Growth' ? 100 : 50;
  const dbQuota = seed.plan === 'Enterprise' ? 100 : seed.plan === 'Growth' ? 40 : 15;
  const dbStorageBase =
    seed.plan === 'Enterprise'
      ? 24 + ((idx * 7) % 58)
      : seed.plan === 'Growth'
      ? 9 + ((idx * 5) % 24)
      : 2 + ((idx * 3) % 10);

  return {
    id: `site-${num}`,
    name: seed.name,
    slug,
    domain: seed.domain,
    domainVerified: idx !== 44 && idx !== 49,
    status: isInactive ? 'inactive' : 'active',
    version: isOutdated ? (idx === 15 ? 'v4.10.2' : 'v4.11.4') : MASTER_VERSION,
    region: seed.region,
    plan: seed.plan,
    uptime: isInactive ? 0 : isCriticalDb ? 98.42 : isWarningDb ? 99.61 : Number((99.9 + (idx % 9) * 0.01).toFixed(2)),
    latencyMs: isInactive ? 0 : isCriticalDb ? 284 : isWarningDb ? 118 : 24 + ((idx * 9) % 45),
    requests24h: isInactive ? 0 : seed.plan === 'Enterprise' ? 180000 + idx * 14500 : seed.plan === 'Growth' ? 42000 + idx * 4200 : 8500 + idx * 1100,
    errors24h: isInactive ? 0 : isCriticalDb ? 42 : isWarningDb ? 11 : idx % 5 === 0 ? (idx % 4) + 1 : 0,
    ownerEmail: `admin@${seed.domain}`,
    createdAt: `2025-${String((idx % 11) + 1).padStart(2, '0')}-${String((idx % 26) + 2).padStart(2, '0')}`,
    lastDeployedAt: isOutdated ? '6 days ago' : `${(idx % 14) + 1}h ago`,
    dbName: `mcf_${slug.replace(/-/g, '_').slice(0, 18)}_${num}`,
    dbEngine: seed.engine,
    dbHealth: isCriticalDb ? 'critical' : isWarningDb ? 'warning' : 'healthy',
    dbConnections: isInactive ? 0 : isCriticalDb ? Math.round(dbMax * 0.94) : isWarningDb ? Math.round(dbMax * 0.78) : Math.round(dbMax * (0.14 + (idx % 5) * 0.08)),
    dbMaxConnections: dbMax,
    dbStorageGb: isCriticalDb ? Number((dbQuota * 0.91).toFixed(1)) : isWarningDb ? Number((dbQuota * 0.79).toFixed(1)) : Number(Math.min(dbQuota * 0.72, dbStorageBase).toFixed(1)),
    dbQuotaGb: dbQuota,
    dbLatencyMs: isInactive ? 0 : isCriticalDb ? 168 : isWarningDb ? 54 : 3 + (idx % 11),
    lastBackupAt: idx < 4 ? '18 min ago' : idx % 3 === 0 ? '2h ago' : '6h ago',
    backupCount: 12 + (idx % 19),
  };
});

export const INITIAL_BACKUPS: BackupSnapshot[] = [
  { id: 'bkp-904', siteId: 'site-01', siteName: 'Aurora Daily', dbName: 'mcf_aurora_daily_01', sizeMb: 4280, type: 'Automated', createdAt: '18 min ago', status: 'verified', region: 'us-east-1' },
  { id: 'bkp-903', siteId: 'site-02', siteName: 'Northstar Commerce', dbName: 'mcf_northstar_commerce_02', sizeMb: 6140, type: 'Pre-Migration', createdAt: '44 min ago', status: 'verified', region: 'eu-central-1' },
  { id: 'bkp-902', siteId: 'site-34', siteName: 'Orbit Gaming', dbName: 'mcf_orbit_gaming_34', sizeMb: 8920, type: 'Manual', createdAt: '1h ago', status: 'verified', region: 'us-east-1' },
  { id: 'bkp-901', siteId: 'site-14', siteName: 'Crescent Finance', dbName: 'mcf_crescent_finance_14', sizeMb: 3190, type: 'Automated', createdAt: '2h ago', status: 'verified', region: 'me-central-1' },
  { id: 'bkp-900', siteId: 'site-06', siteName: 'PulseTech Media', dbName: 'mcf_pulsetech_media_06', sizeMb: 5410, type: 'Automated', createdAt: '3h ago', status: 'verified', region: 'us-east-1' },
  { id: 'bkp-899', siteId: 'site-11', siteName: 'Civic Pulse', dbName: 'mcf_civic_pulse_11', sizeMb: 2860, type: 'Pre-Migration', createdAt: '5h ago', status: 'verified', region: 'us-east-1' },
  { id: 'bkp-898', siteId: 'site-23', siteName: 'Bazaar Direct', dbName: 'mcf_bazaar_direct_23', sizeMb: 3740, type: 'Automated', createdAt: '6h ago', status: 'verified', region: 'ap-south-1' },
  { id: 'bkp-897', siteId: 'site-05', siteName: 'Meridian Health', dbName: 'mcf_meridian_health_05', sizeMb: 7120, type: 'Automated', createdAt: '8h ago', status: 'verified', region: 'eu-central-1' },
];

export const INITIAL_RELEASES: ReleaseRecord[] = [
  {
    id: 'rel-1',
    version: 'v4.12.0',
    commitHash: 'a8f3e21',
    channel: 'stable',
    title: 'Multi-region edge cache & content webhook v2',
    notes: [
      'Added zero-downtime edge cache invalidation across 4 regions',
      'Reduced CMS block query latency by 28% on PostgreSQL 16',
      'Introduced signed webhook retries with exponential backoff',
    ],
    releasedAt: '2 hours ago',
    author: 'Hassan Raza',
    sitesCount: 46,
  },
  {
    id: 'rel-2',
    version: 'v4.11.4',
    commitHash: '7c1d904',
    channel: 'hotfix',
    title: 'Hotfix: Connection pool leak on bulk media upload',
    notes: [
      'Patched unreleased client handles during concurrent image resizing',
      'Added hard cap telemetry for PgBouncer idle connections',
    ],
    releasedAt: '4 days ago',
    author: 'Ayesha Malik',
    sitesCount: 3,
  },
  {
    id: 'rel-3',
    version: 'v4.11.0',
    commitHash: '3b40fa8',
    channel: 'stable',
    title: 'Editorial workflow approvals & scheduled publishing',
    notes: [
      'Multi-stage editorial approvals per tenant website',
      'Timezone-aware cron dispatcher for scheduled posts',
    ],
    releasedAt: '12 days ago',
    author: 'Daniel Brooks',
    sitesCount: 0,
  },
  {
    id: 'rel-4',
    version: 'v4.10.2',
    commitHash: 'e92aa11',
    channel: 'rollback',
    title: 'Rollback snapshot prior to schema index refactor',
    notes: [
      'Maintained legacy slug uniqueness constraint for older sites',
      'Flagged for mandatory upgrade to v4.12.0 this sprint',
    ],
    releasedAt: '26 days ago',
    author: 'Hassan Raza',
    sitesCount: 1,
  },
];

export const INITIAL_MIGRATIONS: MigrationRecord[] = [
  {
    id: 'mig-2026-12',
    name: 'Add webhook_deliveries index & payload checksum',
    filename: '20261226_1405_webhook_deliveries_idx.sql',
    version: 'v4.12.0',
    releasedAt: '32 min ago',
    author: 'Hassan Raza',
    sqlPreview: `ALTER TABLE webhook_deliveries
  ADD COLUMN IF NOT EXISTS payload_sha256 VARCHAR(64),
  ADD COLUMN IF NOT EXISTS retry_after TIMESTAMPTZ;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_webhook_status_retry
  ON webhook_deliveries (status, retry_after)
  WHERE status IN ('pending', 'failed');`,
    results: INITIAL_WEBSITES.map((site, idx) => {
      if (idx === 10) {
        return {
          siteId: site.id,
          siteName: site.name,
          domain: site.domain,
          dbName: site.dbName,
          status: 'failed' as const,
          durationMs: 15024,
          errorMessage: 'ERROR 57014: canceling statement due to lock timeout on table "webhook_deliveries"',
        };
      }
      if (idx === 33) {
        return {
          siteId: site.id,
          siteName: site.name,
          domain: site.domain,
          dbName: site.dbName,
          status: 'failed' as const,
          durationMs: 8420,
          errorMessage: 'ERROR 53300: remaining connection slots reserved for superuser (pool exhausted)',
        };
      }
      return {
        siteId: site.id,
        siteName: site.name,
        domain: site.domain,
        dbName: site.dbName,
        status: 'completed' as const,
        durationMs: 320 + ((idx * 97) % 1450),
      };
    }),
  },
  {
    id: 'mig-2026-11',
    name: 'Tenant audit_events partitioning by month',
    filename: '20261218_0930_partition_audit_events.sql',
    version: 'v4.11.4',
    releasedAt: '8 days ago',
    author: 'Ayesha Malik',
    sqlPreview: `CREATE TABLE IF NOT EXISTS audit_events_2027_01
  PARTITION OF audit_events
  FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');

ANALYZE audit_events;`,
    results: INITIAL_WEBSITES.map((site, idx) => ({
      siteId: site.id,
      siteName: site.name,
      domain: site.domain,
      dbName: site.dbName,
      status: 'completed' as const,
      durationMs: 180 + ((idx * 63) % 720),
    })),
  },
  {
    id: 'mig-2026-10',
    name: 'Add locale fallback columns to content_entries',
    filename: '20261204_1712_content_locale_fallback.sql',
    version: 'v4.11.0',
    releasedAt: '22 days ago',
    author: 'Daniel Brooks',
    sqlPreview: `ALTER TABLE content_entries
  ADD COLUMN IF NOT EXISTS fallback_locale VARCHAR(12) DEFAULT 'en-US',
  ADD COLUMN IF NOT EXISTS translation_state VARCHAR(20) DEFAULT 'synced';`,
    results: INITIAL_WEBSITES.map((site, idx) => ({
      siteId: site.id,
      siteName: site.name,
      domain: site.domain,
      dbName: site.dbName,
      status: 'completed' as const,
      durationMs: 240 + ((idx * 41) % 580),
    })),
  },
];

export const INITIAL_ADMINS: AdminUser[] = [
  {
    id: 'adm-1',
    name: 'Hassan Raza',
    email: 'hassan@contentflow.io',
    role: 'Owner',
    mfaEnabled: true,
    status: 'active',
    lastLogin: 'Active now',
    lastIp: '103.217.176.42',
    location: 'Lahore, PK',
    avatarInitials: 'HR',
  },
  {
    id: 'adm-2',
    name: 'Ayesha Malik',
    email: 'ayesha@contentflow.io',
    role: 'Principal Admin',
    mfaEnabled: true,
    status: 'active',
    lastLogin: '14 min ago',
    lastIp: '185.22.14.91',
    location: 'London, UK',
    avatarInitials: 'AM',
  },
  {
    id: 'adm-3',
    name: 'Daniel Brooks',
    email: 'daniel@contentflow.io',
    role: 'DevOps Admin',
    mfaEnabled: true,
    status: 'active',
    lastLogin: '2h ago',
    lastIp: '198.51.100.78',
    location: 'Frankfurt, DE',
    avatarInitials: 'DB',
  },
  {
    id: 'adm-4',
    name: 'Zainab Tariq',
    email: 'zainab@contentflow.io',
    role: 'Auditor',
    mfaEnabled: false,
    status: 'active',
    lastLogin: '1d ago',
    lastIp: '119.156.82.19',
    location: 'Dubai, AE',
    avatarInitials: 'ZT',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'aud-1', actor: 'Hassan Raza', role: 'Owner', action: 'migration.release', target: '20261226_1405_webhook_deliveries_idx.sql', ip: '103.217.176.42', timestamp: '32 min ago', severity: 'warning' },
  { id: 'aud-2', actor: 'Ayesha Malik', role: 'Principal Admin', action: 'backup.manual_create', target: 'mcf_orbit_gaming_34', ip: '185.22.14.91', timestamp: '1h ago', severity: 'info' },
  { id: 'aud-3', actor: 'Hassan Raza', role: 'Owner', action: 'release.deploy_global', target: 'v4.12.0 → 46 websites', ip: '103.217.176.42', timestamp: '2h ago', severity: 'info' },
  { id: 'aud-4', actor: 'System Guard', role: 'Automated', action: 'auth.bruteforce_block', target: 'admin@contentflow.io (12 attempts)', ip: '45.142.214.109', timestamp: '3h ago', severity: 'critical' },
  { id: 'aud-5', actor: 'Daniel Brooks', role: 'DevOps Admin', action: 'domain.dns_verified', target: 'crescentfin.ae', ip: '198.51.100.78', timestamp: '5h ago', severity: 'info' },
  { id: 'aud-6', actor: 'Ayesha Malik', role: 'Principal Admin', action: 'site.deactivate', target: 'oldharbor-archive.net', ip: '185.22.14.91', timestamp: '9h ago', severity: 'warning' },
];

export const INITIAL_SECURITY_ALERTS: SecurityAlert[] = [
  {
    id: 'sec-1',
    title: 'Repeated failed Super Admin login attempts blocked',
    description: '12 consecutive invalid password attempts from Tor exit node targeting /api/admin/auth/login.',
    severity: 'high',
    sourceIp: '45.142.214.109',
    timestamp: '3h ago',
    resolved: false,
  },
  {
    id: 'sec-2',
    title: 'MFA not enrolled on Auditor account',
    description: 'Zainab Tariq (zainab@contentflow.io) has not enabled hardware key or TOTP two-factor authentication.',
    severity: 'medium',
    sourceIp: '119.156.82.19',
    timestamp: '1d ago',
    resolved: false,
  },
  {
    id: 'sec-3',
    title: 'Elevated DB connection burst on Orbit Gaming',
    description: 'Pool reached 94% utilization (188/200) during peak tournament publish window.',
    severity: 'medium',
    sourceIp: 'us-east-1-pg-34',
    timestamp: '22 min ago',
    resolved: false,
  },
];

export const INITIAL_API_ERRORS: ApiErrorLog[] = [
  { id: 'err-1', timestamp: '2 min ago', siteName: 'Orbit Gaming', method: 'POST', endpoint: '/v2/content/publish', statusCode: 503, message: 'DB connection pool timeout after 5000ms', count: 29 },
  { id: 'err-2', timestamp: '11 min ago', siteName: 'Civic Pulse', method: 'GET', endpoint: '/v2/feeds/breaking', statusCode: 500, message: 'Query execution canceled: lock wait exceeded', count: 11 },
  { id: 'err-3', timestamp: '27 min ago', siteName: 'Bazaar Direct', method: 'PUT', endpoint: '/v2/catalog/sync', statusCode: 429, message: 'Upstream webhook rate limit exceeded', count: 7 },
  { id: 'err-4', timestamp: '48 min ago', siteName: 'Aurora Daily', method: 'POST', endpoint: '/v2/media/transform', statusCode: 502, message: 'Edge image worker reset connection', count: 3 },
  { id: 'err-5', timestamp: '1h ago', siteName: 'Driftwood Travel', method: 'GET', endpoint: '/v2/sitemap.xml', statusCode: 404, message: 'Legacy route rewrite missing on v4.11.4', count: 14 },
];

export const INITIAL_FAILED_JOBS: FailedJob[] = [
  { id: 'job-1', queue: 'migrations', jobName: 'RunSchemaMigration', siteName: 'Civic Pulse', attempts: 3, lastError: 'Lock timeout on table webhook_deliveries', failedAt: '29 min ago', status: 'failed' },
  { id: 'job-2', queue: 'webhooks', jobName: 'DispatchPublishEvent', siteName: 'Orbit Gaming', attempts: 5, lastError: 'Target endpoint returned HTTP 503', failedAt: '14 min ago', status: 'failed' },
  { id: 'job-3', queue: 'media', jobName: 'GenerateResponsiveWebP', siteName: 'Bazaar Direct', attempts: 2, lastError: 'Worker OOM killed (limit 512MB)', failedAt: '41 min ago', status: 'failed' },
];

export const INITIAL_LOG_STREAM: StreamLogLine[] = [
  { id: 'l-1', time: '15:02:11.402', level: 'INFO', service: 'edge-router', message: 'Cache purge completed for eu-central-1 (28 tenant zones, 14ms)' },
  { id: 'l-2', time: '15:02:14.018', level: 'INFO', service: 'db-watchdog', message: 'Heartbeat OK: 47/50 isolated pools nominal, 2 warn, 1 critical' },
  { id: 'l-3', time: '15:02:18.920', level: 'ERROR', service: 'pg-pool-34', message: 'mcf_orbit_gaming_34 reached 188/200 connections — queueing incoming reads' },
  { id: 'l-4', time: '15:02:21.113', level: 'WARN', service: 'migration-runner', message: 'Retry queued for site-11 (civipulse.news) after lock timeout' },
  { id: 'l-5', time: '15:02:25.604', level: 'INFO', service: 'backup-agent', message: 'Snapshot bkp-904 verified SHA-256 checksum (4.28 GB → S3 us-east-1)' },
  { id: 'l-6', time: '15:02:29.882', level: 'WARN', service: 'auth-guard', message: 'Rate limiter throttled IP 45.142.214.109 on /api/admin/auth/login' },
  { id: 'l-7', time: '15:02:34.210', level: 'INFO', service: 'deploy-ctrl', message: 'Cluster master synced to v4.12.0 (commit a8f3e21)' },
  { id: 'l-8', time: '15:02:38.775', level: 'ERROR', service: 'api-gateway', message: 'POST /v2/content/publish [orbitgaming.gg] -> 503 Service Unavailable (5002ms)' },
];

export const INITIAL_FEATURE_FLAGS: FeatureFlag[] = [
  { key: 'ai_content_assist', label: 'AI Content Assist', description: 'Enables inline summarization, SEO meta tags, and headline drafting in tenant CMS.', enabled: true, rolloutPct: 100, scope: 'Global' },
  { key: 'edge_cache_v2', label: 'Edge Caching CDN v2', description: 'Stale-while-revalidate edge caching across 24 PoPs with instant tag invalidation.', enabled: true, rolloutPct: 100, scope: 'Global' },
  { key: 'auto_schema_sync', label: 'Auto-Schema Sync', description: 'Automatically runs non-destructive migrations after a canary pass succeeds.', enabled: false, rolloutPct: 25, scope: 'Beta' },
  { key: 'rate_limiter_v2', label: 'Adaptive Rate Limiting v2', description: 'Token-bucket burst protection per tenant API key and IP reputation.', enabled: true, rolloutPct: 100, scope: 'Enterprise' },
  { key: 'signed_webhooks', label: 'HMAC Signed Webhooks', description: 'Requires SHA-256 payload signatures on all outbound publish events.', enabled: true, rolloutPct: 90, scope: 'Global' },
  { key: 'maintenance_banner', label: 'Global Maintenance Banner', description: 'Displays scheduled maintenance notice across all tenant admin consoles.', enabled: false, rolloutPct: 0, scope: 'Global' },
];

export const TRAFFIC_DATA_24H = [
  { time: '00:00', requests: 182, errors: 4, latency: 36 },
  { time: '03:00', requests: 145, errors: 2, latency: 32 },
  { time: '06:00', requests: 210, errors: 3, latency: 34 },
  { time: '09:00', requests: 348, errors: 7, latency: 41 },
  { time: '12:00', requests: 462, errors: 12, latency: 49 },
  { time: '15:00', requests: 528, errors: 19, latency: 56 },
  { time: '18:00', requests: 491, errors: 8, latency: 44 },
  { time: '21:00', requests: 365, errors: 5, latency: 38 },
];

export const TRAFFIC_DATA_7D = [
  { time: 'Mon', requests: 2410, errors: 42, latency: 38 },
  { time: 'Tue', requests: 2680, errors: 35, latency: 37 },
  { time: 'Wed', requests: 2890, errors: 58, latency: 43 },
  { time: 'Thu', requests: 3120, errors: 41, latency: 40 },
  { time: 'Fri', requests: 3420, errors: 64, latency: 47 },
  { time: 'Sat', requests: 2290, errors: 28, latency: 34 },
  { time: 'Sun', requests: 2180, errors: 24, latency: 33 },
];

export const TRAFFIC_DATA_30D = [
  { time: 'Wk 1', requests: 16400, errors: 280, latency: 39 },
  { time: 'Wk 2', requests: 17900, errors: 245, latency: 37 },
  { time: 'Wk 3', requests: 19250, errors: 318, latency: 42 },
  { time: 'Wk 4', requests: 20810, errors: 292, latency: 41 },
];

export const UPTIME_BARS_60D = Array.from({ length: 60 }, (_, i) => ({
  day: `D-${60 - i}`,
  status: i === 42 ? 'degraded' : i === 57 ? 'degraded' : i === 18 ? 'incident' : 'up',
  uptime: i === 18 ? 99.12 : i === 42 || i === 57 ? 99.64 : 100,
}));
