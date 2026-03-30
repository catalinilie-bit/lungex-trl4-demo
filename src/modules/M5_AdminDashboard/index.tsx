import React, { useState } from 'react';
import {
  Activity,
  Target,
  TrendingUp,
  Shield,
  Wifi,
  BarChart3,
  Lock,
  Users,
  Layers,
  ChevronDown,
  ChevronUp,
  Eye,
  Microscope,
  Dna,
  BrainCircuit,
  Combine,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// ── Color tokens ────────────────────────────────────────────
const C = {
  primary: '#1E40AF',
  primaryLight: '#3B82F6',
  accent: '#0EA5E9',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  cardBg: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#CBD5E1',
  text: '#1E293B',
  textSecondary: '#475569',
  muted: '#64748B',
  dim: '#94A3B8',
  green: '#16A34A',
  red: '#DC2626',
  blue: '#3B82F6',
  purple: '#8B5CF6',
  orange: '#F59E0B',
  teal: '#14B8A6',
  pink: '#EC4899',
  cyan: '#06B6D4',
  yellow: '#EAB308',
  gray: '#6B7280',
} as const;

// ── Real data from federated_learning_simulation.json ────────
const globalModelEvolution = [
  { round: 1, accuracy: 0.821, auc: 0.862, loss: 0.368 },
  { round: 2, accuracy: 0.835, auc: 0.878, loss: 0.312 },
  { round: 3, accuracy: 0.845, auc: 0.891, loss: 0.268 },
  { round: 4, accuracy: 0.853, auc: 0.903, loss: 0.231 },
  { round: 5, accuracy: 0.859, auc: 0.912, loss: 0.201 },
  { round: 6, accuracy: 0.863, auc: 0.917, loss: 0.181 },
  { round: 7, accuracy: 0.866, auc: 0.921, loss: 0.166 },
  { round: 8, accuracy: 0.868, auc: 0.924, loss: 0.154 },
  { round: 9, accuracy: 0.870, auc: 0.926, loss: 0.145 },
  { round: 10, accuracy: 0.872, auc: 0.928, loss: 0.137 },
];

// ── Center data from federated_learning_simulation.json ──────
const centerData = [
  {
    id: 'bucharest',
    name: 'Bucharest',
    fullName: 'Qualipat Bucuresti',
    cases: 8,
    accuracyR1: 0.846,
    accuracyR10: 0.891,
    aucR10: 0.925,
    lossR10: 0.127,
    x: 260,
    y: 185,
    status: 'online' as const,
  },
  {
    id: 'cluj',
    name: 'Cluj-Napoca',
    fullName: 'Qualipat Cluj-Napoca',
    cases: 7,
    accuracyR1: 0.828,
    accuracyR10: 0.882,
    aucR10: 0.921,
    lossR10: 0.141,
    x: 175,
    y: 90,
    status: 'online' as const,
  },
  {
    id: 'timisoara',
    name: 'Timisoara',
    fullName: 'Qualipat Timisoara',
    cases: 6,
    accuracyR1: 0.817,
    accuracyR10: 0.868,
    aucR10: 0.913,
    lossR10: 0.156,
    x: 100,
    y: 145,
    status: 'online' as const,
  },
  {
    id: 'iasi',
    name: 'Iasi',
    fullName: 'Qualipat Iasi',
    cases: 5,
    accuracyR1: 0.802,
    accuracyR10: 0.851,
    aucR10: 0.904,
    lossR10: 0.173,
    x: 320,
    y: 65,
    status: 'online' as const,
  },
  {
    id: 'oradea',
    name: 'Oradea',
    fullName: 'Qualipat Oradea',
    cases: 4,
    accuracyR1: 0.783,
    accuracyR10: 0.834,
    aucR10: 0.891,
    lossR10: 0.192,
    x: 120,
    y: 75,
    status: 'online' as const,
  },
];

// ── Performance by histology type from ai_predictions.json ───
const histologyPerformance = [
  { type: 'Adenocarcinoma', cases: 15, accuracy: 0.902, sensitivity: 0.884, specificity: 0.895, auc: 0.938 },
  { type: 'Squamous', cases: 8, accuracy: 0.853, sensitivity: 0.827, specificity: 0.871, auc: 0.912 },
  { type: 'SCLC', cases: 4, accuracy: 0.816, sensitivity: 0.821, specificity: 0.843, auc: 0.887 },
  { type: 'Large Cell', cases: 2, accuracy: 0.750, sensitivity: 0.750, specificity: 0.755, auc: 0.812 },
  { type: 'NSCLC-NOS', cases: 1, accuracy: 0.769, sensitivity: 0.738, specificity: 0.781, auc: 0.834 },
];

// ── Per-modality performance from ai_predictions.json ────────
const modalityPerformance = [
  { modality: 'Histology Only', accuracy: 0.845, auc: 0.902, icon: Microscope, color: C.blue },
  { modality: 'Molecular Only', accuracy: 0.782, auc: 0.851, icon: Dna, color: C.green },
  { modality: 'Transcriptomic Only', accuracy: 0.768, auc: 0.834, icon: BrainCircuit, color: C.purple },
  { modality: 'Multimodal Fusion', accuracy: 0.872, auc: 0.918, icon: Combine, color: C.accent },
];

// ── Blockchain audit trail from federated_learning_simulation.json ──
const blockchainAuditTrail = [
  {
    event: 1,
    timestamp: '2026-03-21T08:00:00Z',
    node: 'Bucharest Central',
    type: 'FL Round Start',
    round: 1,
    message: 'Received global model v1.3, starting local training on 65 samples',
    hash: 'sha256_0x7f2a8c1b9e3d4f5a',
    prevHash: 'genesis_block',
  },
  {
    event: 2,
    timestamp: '2026-03-21T08:12:15Z',
    node: 'Bucharest Central',
    type: 'FL Round Complete',
    round: 1,
    message: 'Local training complete; submitting encrypted gradients',
    hash: 'sha256_0x1a2b3c4d5e6f7a8b',
    prevHash: 'sha256_0x7f2a8c1b9e3d4f5a',
  },
  {
    event: 3,
    timestamp: '2026-03-21T08:15:30Z',
    node: 'Cluj Regional',
    type: 'FL Round Complete',
    round: 1,
    message: 'Local training complete; encrypted gradients submitted',
    hash: 'sha256_0x2b3c4d5e6f7a8b9c',
    prevHash: 'sha256_0x1a2b3c4d5e6f7a8b',
  },
  {
    event: 4,
    timestamp: '2026-03-21T08:30:00Z',
    node: 'Aggregation Server',
    type: 'Aggregation Complete',
    round: 1,
    message: 'FedAvg aggregation complete; global accuracy 0.821',
    hash: 'sha256_0x3c4d5e6f7a8b9c0d',
    prevHash: 'sha256_0x2b3c4d5e6f7a8b9c',
  },
  {
    event: 5,
    timestamp: '2026-03-21T09:00:00Z',
    node: 'Governance Board',
    type: 'Model Verified',
    round: 1,
    message: 'Round 1 accuracy (0.821) exceeds baseline (0.785); deployment approved',
    hash: 'sha256_0x4d5e6f7a8b9c0d1e',
    prevHash: 'sha256_0x3c4d5e6f7a8b9c0d',
  },
  {
    event: 6,
    timestamp: '2026-03-23T08:00:00Z',
    node: 'Bucharest Central',
    type: 'FL Round Start',
    round: 2,
    message: 'Round 2 initiated; local training beginning',
    hash: 'sha256_0x5e6f7a8b9c0d1e2f',
    prevHash: 'sha256_0x4d5e6f7a8b9c0d1e',
  },
  {
    event: 7,
    timestamp: '2026-03-23T08:30:00Z',
    node: 'Aggregation Server',
    type: 'Aggregation Complete',
    round: 2,
    message: 'FedAvg round 2 complete; global accuracy improved to 0.835',
    hash: 'sha256_0x6f7a8b9c0d1e2f3a',
    prevHash: 'sha256_0x5e6f7a8b9c0d1e2f',
  },
  {
    event: 8,
    timestamp: '2026-03-25T08:00:00Z',
    node: 'Oradea Regional',
    type: 'GDPR Audit',
    round: null,
    message: 'Routine audit: 30 samples verified, no unauthorized access, GDPR compliance confirmed',
    hash: 'sha256_0x7a8b9c0d1e2f3a4b',
    prevHash: 'sha256_0x6f7a8b9c0d1e2f3a',
  },
  {
    event: 9,
    timestamp: '2026-03-25T16:00:00Z',
    node: 'Aggregation Server',
    type: 'Final Aggregation',
    round: 10,
    message: 'Final round 10 complete; model converged at accuracy 0.872. Privacy epsilon: 7.4',
    hash: 'sha256_0x8b9c0d1e2f3a4b5c',
    prevHash: 'sha256_0x7a8b9c0d1e2f3a4b',
  },
  {
    event: 10,
    timestamp: '2026-03-25T17:00:00Z',
    node: 'Governance Board',
    type: 'Clinical Approval',
    round: null,
    message: 'Federated model approved for clinical deployment in all 5 centers. Privacy and security audit passed.',
    hash: 'sha256_0x9c0d1e2f3a4b5c6d',
    prevHash: 'sha256_0x8b9c0d1e2f3a4b5c',
  },
];

// ── Cohort distributions (derived from 30-case TRL4 development cohort) ──
const cohortHistology = [
  { name: 'Adenocarcinoma', value: 15, color: C.blue },
  { name: 'Squamous', value: 8, color: C.green },
  { name: 'SCLC', value: 4, color: C.purple },
  { name: 'Large Cell', value: 2, color: C.teal },
  { name: 'NSCLC-NOS', value: 1, color: C.orange },
];

const cohortStage = [
  { name: 'Stage I', value: 7, color: '#16A34A' },
  { name: 'Stage II', value: 8, color: '#3B82F6' },
  { name: 'Stage III', value: 10, color: '#0EA5E9' },
  { name: 'Stage IV', value: 5, color: '#DC2626' },
];

const cohortCenter = [
  { name: 'Bucharest', value: 8, color: '#3B82F6' },
  { name: 'Cluj', value: 7, color: '#16A34A' },
  { name: 'Timisoara', value: 6, color: '#8B5CF6' },
  { name: 'Iasi', value: 5, color: '#0EA5E9' },
  { name: 'Oradea', value: 4, color: '#F59E0B' },
];

const cohortSex = [
  { name: 'Male', value: 17, color: C.blue },
  { name: 'Female', value: 13, color: C.pink },
];

// ── KPI data (from ai_predictions overall_performance_metrics) ──
const kpis = [
  {
    label: 'Total Cases Analyzed',
    value: '30',
    icon: Activity,
    detail: 'Across 5 federated centers',
    accentColor: C.blue,
  },
  {
    label: 'Model Accuracy',
    value: '87.2%',
    icon: Target,
    detail: 'Global model after 10 FL rounds',
    accentColor: C.green,
  },
  {
    label: 'AUC-ROC Score',
    value: '0.918',
    icon: BarChart3,
    detail: 'Multimodal fusion performance',
    accentColor: C.accent,
  },
  {
    label: 'Sensitivity',
    value: '85.1%',
    icon: Eye,
    detail: 'True positive detection rate',
    accentColor: C.purple,
  },
];

// ── Romania SVG outline ──────────────────────────────────────
const romaniaPath =
  'M90,50 L120,30 L160,25 L200,20 L240,18 L280,25 L310,30 ' +
  'L340,45 L355,65 L360,90 L350,120 L345,150 L350,175 ' +
  'L355,195 L340,215 L320,225 L295,230 L270,225 L250,220 ' +
  'L230,225 L210,235 L190,240 L170,235 L150,225 L130,215 ' +
  'L110,200 L95,180 L80,160 L75,135 L78,110 L82,85 L85,65 Z';

// ── Inline keyframes ─────────────────────────────────────────
const pulseKeyframes = `
@keyframes centerPulse {
  0% { r: 6; opacity: 1; }
  50% { r: 14; opacity: 0.2; }
  100% { r: 6; opacity: 1; }
}
`;

// ── Chart tooltip ────────────────────────────────────────────
const FLChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg border px-4 py-3 shadow-xl"
      style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderColor: '#E2E8F0' }}
    >
      <p className="mb-2 text-sm font-semibold" style={{ color: C.text }}>
        Round {label}
      </p>
      {payload.map((entry: any) => (
        <p key={entry.name} className="text-xs" style={{ color: entry.color }}>
          {entry.name}:{' '}
          {entry.name === 'Loss'
            ? entry.value.toFixed(3)
            : `${(entry.value * 100).toFixed(1)}%`}
        </p>
      ))}
    </div>
  );
};

// ── Audit event type badge color ─────────────────────────────
const getEventTypeStyle = (type: string) => {
  if (type.includes('Start')) return { bg: '#3B82F618', color: C.blue };
  if (type.includes('Complete') || type.includes('Aggregation') || type.includes('Final'))
    return { bg: '#16A34A18', color: C.green };
  if (type.includes('Verified') || type.includes('Approval'))
    return { bg: '#8B5CF618', color: C.purple };
  if (type.includes('Audit') || type.includes('GDPR'))
    return { bg: '#0EA5E918', color: C.yellow };
  return { bg: '#64748B18', color: C.gray };
};

// ═══════════════════════════════════════════════════════════════
// Main Dashboard Component
// ═══════════════════════════════════════════════════════════════
const AdminDashboard: React.FC = () => {
  const [hoveredCenter, setHoveredCenter] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [auditExpanded, setAuditExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'cohort'>('overview');

  const visibleAuditEntries = auditExpanded
    ? blockchainAuditTrail
    : blockchainAuditTrail.slice(0, 5);

  return (
    <div className="min-h-screen w-full p-4 md:p-6" style={{ backgroundColor: C.bg }}>
      <style>{pulseKeyframes}</style>

      {/* ── Header ─────────────────────────────────────── */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: C.text }}>
            LUNGEX Administration Dashboard
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Federated Learning Monitoring &bull; Multimodal AI Performance &bull; Cohort Analytics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
            style={{ backgroundColor: '#16A34A18', color: C.green }}
          >
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            System Online &bull; 5 Centers Connected
          </div>
          <div
            className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium"
            style={{ backgroundColor: '#8B5CF618', color: C.purple }}
          >
            <Lock size={12} />
            DP-Secured (epsilon 7.4)
          </div>
        </div>
      </div>

      {/* ── Tab Switcher ───────────────────────────────── */}
      <div className="mb-6 flex gap-1 rounded-lg p-1" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        {[
          { key: 'overview' as const, label: 'Performance Overview', icon: BarChart3 },
          { key: 'cohort' as const, label: 'Cohort Analytics', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all"
              style={{
                backgroundColor: isActive ? C.primary : 'transparent',
                color: isActive ? C.text : C.muted,
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* ── KPI Cards ──────────────────────────────── */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="relative overflow-hidden rounded-xl border-l-4 p-5"
                  style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeftColor: kpi.accentColor }}
                >
                  <Icon
                    size={72}
                    className="pointer-events-none absolute -right-2 -top-2 opacity-[0.04]"
                    style={{ color: kpi.accentColor }}
                  />
                  <div className="flex items-start justify-between">
                    <div>
                      <p
                        className="text-xs font-medium uppercase tracking-wider"
                        style={{ color: C.muted }}
                      >
                        {kpi.label}
                      </p>
                      <p className="mt-1 text-3xl font-bold" style={{ color: C.text }}>
                        {kpi.value}
                      </p>
                    </div>
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${kpi.accentColor}18` }}
                    >
                      <Icon size={20} style={{ color: kpi.accentColor }} />
                    </div>
                  </div>
                  <p className="mt-3 text-xs" style={{ color: C.muted }}>
                    {kpi.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* ── Two-column: FL Chart + Romania Map ──────── */}
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Federated Learning Evolution Chart */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold" style={{ color: C.text }}>
                  Federated Learning Progress
                </h2>
                <span className="rounded-md px-2 py-1 text-xs font-medium" style={{ backgroundColor: '#16A34A18', color: C.green }}>
                  10 Rounds Completed
                </span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={globalModelEvolution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="round"
                    stroke={C.muted}
                    tick={{ fontSize: 11, fill: C.muted }}
                    label={{
                      value: 'Communication Round',
                      position: 'insideBottom',
                      offset: -2,
                      fill: C.muted,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke={C.muted}
                    tick={{ fontSize: 11, fill: C.muted }}
                    domain={[0.75, 1.0]}
                    tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke={C.muted}
                    tick={{ fontSize: 11, fill: C.muted }}
                    domain={[0, 0.4]}
                    tickFormatter={(v: number) => v.toFixed(2)}
                  />
                  <Tooltip content={<FLChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: C.muted, paddingTop: 8 }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy"
                    stroke={C.blue}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: C.blue }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="auc"
                    name="AUC-ROC"
                    stroke={C.green}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: C.green }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="loss"
                    name="Loss"
                    stroke={C.red}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ r: 3, fill: C.red }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-3 flex flex-wrap gap-4 text-xs" style={{ color: C.muted }}>
                <span>
                  Initial accuracy: <strong style={{ color: C.text }}>82.1%</strong>
                </span>
                <span>
                  Final accuracy: <strong style={{ color: C.green }}>87.2%</strong>
                </span>
                <span>
                  Improvement: <strong style={{ color: C.accent }}>+5.1pp</strong>
                </span>
              </div>
            </div>

            {/* Romania Map with Centers */}
            <div className="relative rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold" style={{ color: C.text }}>
                  Federated Centers &mdash; Romania
                </h2>
                <span className="text-xs" style={{ color: C.muted }}>
                  30 total cases distributed
                </span>
              </div>

              <div className="relative">
                <svg viewBox="0 0 420 280" className="h-auto w-full" style={{ maxHeight: 280 }}>
                  <path d={romaniaPath} fill={C.primary} opacity="0.08" />
                  <path d={romaniaPath} fill="none" stroke={C.primary} strokeWidth="1.5" opacity="0.5" />

                  {centerData.map((center) => {
                    const isHovered = hoveredCenter === center.id;
                    return (
                      <g key={center.id}>
                        {/* Pulse ring */}
                        <circle
                          cx={center.x}
                          cy={center.y}
                          r="6"
                          fill="none"
                          stroke={C.green}
                          strokeWidth="1.5"
                          opacity="0.6"
                          style={{
                            animation: 'centerPulse 2.5s ease-in-out infinite',
                            transformOrigin: `${center.x}px ${center.y}px`,
                          }}
                        />
                        {/* Size indicator ring */}
                        <circle
                          cx={center.x}
                          cy={center.y}
                          r={4 + (center.cases / 65) * 4}
                          fill={C.green}
                          opacity={isHovered ? 0.3 : 0.12}
                        />
                        {/* Main dot */}
                        <circle
                          cx={center.x}
                          cy={center.y}
                          r="5"
                          fill={C.green}
                          className="cursor-pointer"
                          style={{ transition: 'r 0.2s' }}
                          onMouseEnter={(e) => {
                            const svgRect = (
                              e.target as SVGElement
                            ).closest('svg')?.getBoundingClientRect();
                            if (svgRect) {
                              setTooltipPos({
                                x: e.clientX - svgRect.left,
                                y: e.clientY - svgRect.top,
                              });
                            }
                            setHoveredCenter(center.id);
                          }}
                          onMouseLeave={() => setHoveredCenter(null)}
                        />
                        {/* City label */}
                        <text
                          x={center.x}
                          y={center.y + 20}
                          textAnchor="middle"
                          fill={C.muted}
                          fontSize="9"
                          fontFamily="inherit"
                        >
                          {center.name}
                        </text>
                        {/* Case count */}
                        <text
                          x={center.x}
                          y={center.y + 30}
                          textAnchor="middle"
                          fill={C.accent}
                          fontSize="8"
                          fontWeight="bold"
                          fontFamily="inherit"
                        >
                          {center.cases} cases
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Map tooltip */}
                {hoveredCenter &&
                  (() => {
                    const center = centerData.find((c) => c.id === hoveredCenter);
                    if (!center) return null;
                    return (
                      <div
                        className="pointer-events-none absolute z-50 rounded-lg border px-4 py-3 shadow-xl"
                        style={{
                          left: tooltipPos.x + 15,
                          top: tooltipPos.y - 40,
                          backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                          borderColor: '#E2E8F0',
                          minWidth: 220,
                        }}
                      >
                        <p className="text-sm font-semibold" style={{ color: C.text }}>
                          {center.fullName}
                        </p>
                        <div className="mt-2 space-y-1">
                          <p className="text-xs" style={{ color: C.muted }}>
                            Local dataset:{' '}
                            <span style={{ color: C.accent }}>{center.cases} cases</span>
                          </p>
                          <p className="text-xs" style={{ color: C.muted }}>
                            Accuracy (R10):{' '}
                            <span style={{ color: C.green }}>
                              {(center.accuracyR10 * 100).toFixed(1)}%
                            </span>
                          </p>
                          <p className="text-xs" style={{ color: C.muted }}>
                            AUC (R10):{' '}
                            <span style={{ color: C.blue }}>
                              {center.aucR10.toFixed(3)}
                            </span>
                          </p>
                          <p className="text-xs" style={{ color: C.muted }}>
                            Improvement:{' '}
                            <span style={{ color: C.accent }}>
                              +{((center.accuracyR10 - center.accuracyR1) * 100).toFixed(1)}pp
                            </span>
                          </p>
                        </div>
                        <div className="mt-2 flex items-center gap-1">
                          <Wifi size={10} style={{ color: C.green }} />
                          <span className="text-[10px] font-medium" style={{ color: C.green }}>
                            Online
                          </span>
                        </div>
                      </div>
                    );
                  })()}
              </div>

              {/* Legend */}
              <div className="mt-2 flex items-center gap-5 text-xs" style={{ color: C.muted }}>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: C.green }}
                  />
                  Online
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers size={12} />
                  Dot size proportional to dataset
                </span>
              </div>
            </div>
          </div>

          {/* ── Performance by Histology Type ──────────── */}
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
                Performance by Histology Type
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={histologyPerformance}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    type="number"
                    domain={[0.6, 1]}
                    tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
                    stroke={C.muted}
                    tick={{ fontSize: 11, fill: C.muted }}
                  />
                  <YAxis
                    type="category"
                    dataKey="type"
                    stroke={C.muted}
                    tick={{ fontSize: 11, fill: C.muted }}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      borderColor: '#E2E8F0',
                      borderRadius: 8,
                    }}
                    labelStyle={{ color: C.text, fontWeight: 600 }}
                    itemStyle={{ color: C.muted, fontSize: 12 }}
                    formatter={(value: any, name: any) => [
                      `${(value * 100).toFixed(1)}%`,
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: C.muted }} />
                  <Bar dataKey="accuracy" name="Accuracy" fill={C.blue} radius={[0, 4, 4, 0]} barSize={14} />
                  <Bar dataKey="auc" name="AUC-ROC" fill={C.green} radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1">
                {histologyPerformance.map((h) => (
                  <div key={h.type} className="flex items-center justify-between text-xs">
                    <span style={{ color: C.muted }}>
                      {h.type}{' '}
                      <span style={{ color: C.accent }}>({h.cases} cases)</span>
                    </span>
                    <span style={{ color: C.text }}>
                      {(h.accuracy * 100).toFixed(1)}% accuracy
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Per-Modality Performance ──────────────── */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
                Per-Modality Performance Comparison
              </h2>
              <div className="space-y-4">
                {modalityPerformance.map((m) => {
                  const Icon = m.icon;
                  const isBest = m.modality === 'Multimodal Fusion';
                  return (
                    <div
                      key={m.modality}
                      className="rounded-lg p-4"
                      style={{
                        backgroundColor: isBest ? `${C.accent}08` : '#F8FAFC10',
                        border: isBest ? `1px solid ${C.accent}30` : '1px solid #E2E8F0',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${m.color}18` }}
                        >
                          <Icon size={18} style={{ color: m.color }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium" style={{ color: C.text }}>
                              {m.modality}
                            </p>
                            {isBest && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{ backgroundColor: `${C.accent}20`, color: C.accent }}
                              >
                                BEST
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex gap-6">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
                                Accuracy
                              </span>
                              <p className="text-lg font-bold" style={{ color: m.color }}>
                                {(m.accuracy * 100).toFixed(1)}%
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
                                AUC-ROC
                              </span>
                              <p className="text-lg font-bold" style={{ color: m.color }}>
                                {m.auc.toFixed(3)}
                              </p>
                            </div>
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="hidden w-32 sm:block">
                          <div
                            className="h-2 w-full rounded-full"
                            style={{ backgroundColor: '#E2E8F0' }}
                          >
                            <div
                              className="h-2 rounded-full transition-all"
                              style={{
                                width: `${((m.accuracy - 0.7) / 0.2) * 100}%`,
                                backgroundColor: m.color,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-xs" style={{ color: C.muted }}>
                Multimodal fusion yields <strong style={{ color: C.accent }}>+2.7%</strong> accuracy
                improvement over the best single modality (histology only).
              </p>
            </div>
          </div>

          {/* ── Blockchain Audit Trail ──────────────────── */}
          <div className="mb-6 rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield size={18} style={{ color: C.accent }} />
                <h2 className="text-base font-semibold" style={{ color: C.text }}>
                  Blockchain Audit Trail
                </h2>
              </div>
              <span className="rounded-md px-2 py-1 text-xs font-medium" style={{ backgroundColor: '#0EA5E918', color: C.accent }}>
                {blockchainAuditTrail.length} Events Recorded
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    {['#', 'Timestamp', 'Event Type', 'Node', 'Message', 'Hash'].map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: C.muted }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleAuditEntries.map((entry) => {
                    const typeStyle = getEventTypeStyle(entry.type);
                    return (
                      <tr
                        key={entry.event}
                        className="transition-colors hover:bg-white/[0.02]"
                        style={{ borderBottom: '1px solid #1E2D3D' }}
                      >
                        <td
                          className="px-3 py-3 font-mono text-xs font-medium"
                          style={{ color: C.accent }}
                        >
                          {entry.event}
                        </td>
                        <td
                          className="whitespace-nowrap px-3 py-3 font-mono text-xs"
                          style={{ color: C.muted }}
                        >
                          {entry.timestamp.replace('T', ' ').replace('Z', '')}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium"
                            style={{ backgroundColor: typeStyle.bg, color: typeStyle.color }}
                          >
                            {entry.type}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs" style={{ color: C.text }}>
                          {entry.node}
                        </td>
                        <td
                          className="max-w-xs truncate px-3 py-3 text-xs"
                          style={{ color: C.muted }}
                          title={entry.message}
                        >
                          {entry.message}
                        </td>
                        <td
                          className="whitespace-nowrap px-3 py-3 font-mono text-[11px]"
                          style={{ color: C.accent }}
                        >
                          {entry.hash.substring(0, 24)}...
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button
              onClick={() => setAuditExpanded(!auditExpanded)}
              className="mt-3 flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
              style={{ color: C.blue }}
            >
              {auditExpanded ? (
                <>
                  <ChevronUp size={14} /> Show less
                </>
              ) : (
                <>
                  <ChevronDown size={14} /> Show all {blockchainAuditTrail.length} events
                </>
              )}
            </button>
          </div>
        </>
      )}

      {activeTab === 'cohort' && (
        <>
          {/* ── Cohort Overview Header ─────────────────── */}
          <div className="mb-6 rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-3">
              <Users size={20} style={{ color: C.accent }} />
              <div>
                <h2 className="text-base font-semibold" style={{ color: C.text }}>
                  Patient Cohort Overview
                </h2>
                <p className="text-xs" style={{ color: C.muted }}>
                  30 patients across 5 federated medical centers &bull; TRL4 development cohort &bull; November 2025 - March 2026
                </p>
              </div>
            </div>
          </div>

          {/* ── Pie Charts Row ─────────────────────────── */}
          <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {/* Histology Distribution */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-3 text-sm font-semibold" style={{ color: C.text }}>
                Histology Distribution
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={cohortHistology}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={35}
                    paddingAngle={2}
                    label={false}
                  >
                    {cohortHistology.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      borderColor: '#E2E8F0',
                      borderRadius: 8,
                    }}
                    itemStyle={{ color: C.text, fontSize: 12 }}
                    formatter={(value: any, name: any) => [
                      `${value} cases (${((value / 30) * 100).toFixed(1)}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 space-y-1">
                {cohortHistology.map((h) => (
                  <div key={h.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: h.color }}
                      />
                      <span style={{ color: C.muted }}>{h.name}</span>
                    </span>
                    <span style={{ color: C.text }}>{h.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinical Stage Distribution */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-3 text-sm font-semibold" style={{ color: C.text }}>
                Clinical Stage Distribution
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={cohortStage}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={35}
                    paddingAngle={2}
                    label={false}
                  >
                    {cohortStage.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      borderColor: '#E2E8F0',
                      borderRadius: 8,
                    }}
                    itemStyle={{ color: C.text, fontSize: 12 }}
                    formatter={(value: any, name: any) => [
                      `${value} cases (${((value / 30) * 100).toFixed(1)}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 space-y-1">
                {cohortStage.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span style={{ color: C.muted }}>{s.name}</span>
                    </span>
                    <span style={{ color: C.text }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Collection Center Distribution */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-3 text-sm font-semibold" style={{ color: C.text }}>
                Cases by Center
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={cohortCenter} margin={{ left: -10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="name"
                    stroke={C.muted}
                    tick={{ fontSize: 9, fill: C.muted }}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke={C.muted} tick={{ fontSize: 10, fill: C.muted }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      borderColor: '#E2E8F0',
                      borderRadius: 8,
                    }}
                    itemStyle={{ color: C.text, fontSize: 12 }}
                  />
                  <Bar dataKey="value" name="Cases" radius={[4, 4, 0, 0]} barSize={28}>
                    {cohortCenter.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Sex Distribution */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-3 text-sm font-semibold" style={{ color: C.text }}>
                Sex Distribution
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={cohortSex}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={35}
                    paddingAngle={3}
                    label={false}
                  >
                    {cohortSex.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      borderColor: '#E2E8F0',
                      borderRadius: 8,
                    }}
                    itemStyle={{ color: C.text, fontSize: 12 }}
                    formatter={(value: any, name: any) => [
                      `${value} patients (${((value / 30) * 100).toFixed(1)}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 space-y-1">
                {cohortSex.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span style={{ color: C.muted }}>{s.name}</span>
                    </span>
                    <span style={{ color: C.text }}>
                      {s.value} ({((s.value / 30) * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Center Performance Comparison ──────────── */}
          <div className="mb-6 rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
              Per-Center Performance (After 10 FL Rounds)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    {[
                      'Center',
                      'Cases',
                      'Accuracy (R1)',
                      'Accuracy (R10)',
                      'AUC-ROC (R10)',
                      'Loss (R10)',
                      'Improvement',
                    ].map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: C.muted }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {centerData.map((center) => (
                    <tr
                      key={center.id}
                      className="transition-colors hover:bg-white/[0.02]"
                      style={{ borderBottom: '1px solid #1E2D3D' }}
                    >
                      <td className="px-4 py-3 text-sm font-medium" style={{ color: C.text }}>
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: C.green }}
                          />
                          {center.fullName}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium" style={{ color: C.accent }}>
                        {center.cases}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: C.muted }}>
                        {(center.accuracyR1 * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 font-medium" style={{ color: C.green }}>
                        {(center.accuracyR10 * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3" style={{ color: C.blue }}>
                        {center.aucR10.toFixed(3)}
                      </td>
                      <td className="px-4 py-3" style={{ color: C.text }}>
                        {center.lossR10.toFixed(3)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs font-medium" style={{ color: C.green }}>
                          <TrendingUp size={12} />+
                          {((center.accuracyR10 - center.accuracyR1) * 100).toFixed(1)}pp
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Additional Metrics from ai_predictions ─── */}
          <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Overall Performance Metrics */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-4 text-sm font-semibold" style={{ color: C.text }}>
                Overall Performance Metrics
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Accuracy', value: 0.872 },
                  { label: 'Sensitivity', value: 0.851 },
                  { label: 'Specificity', value: 0.889 },
                  { label: 'Precision', value: 0.868 },
                  { label: 'F1-Score', value: 0.859 },
                  { label: "Cohen's Kappa", value: 0.762 },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: C.muted }}>{m.label}</span>
                      <span style={{ color: C.text }} className="font-medium">
                        {(m.value * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full" style={{ backgroundColor: '#E2E8F0' }}>
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${m.value * 100}%`,
                          backgroundColor: m.value >= 0.85 ? C.green : m.value >= 0.75 ? C.blue : C.accent,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Differential Privacy Info */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold" style={{ color: C.text }}>
                <Lock size={14} style={{ color: C.accent }} />
                Differential Privacy Parameters
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Privacy Mechanism', value: 'Gaussian DP-SGD' },
                  { label: 'Epsilon (raw)', value: '8.7' },
                  { label: 'Delta', value: '1e-5' },
                  { label: 'Noise Scale (sigma)', value: '0.45' },
                  { label: 'Clipping Norm', value: '1.0' },
                  { label: 'Privacy Loss / Round', value: '0.28' },
                  { label: 'Accumulated (10 rounds)', value: '2.8' },
                  { label: 'Effective Epsilon (amplified)', value: '7.4' },
                ].map((p) => (
                  <div key={p.label} className="flex items-center justify-between text-xs">
                    <span style={{ color: C.muted }}>{p.label}</span>
                    <span className="font-mono font-medium" style={{ color: C.accent }}>
                      {p.value}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-relaxed" style={{ color: C.muted }}>
                Strong privacy guarantees: the model learns general patterns while individual
                patient data is minimally leaked. An adversary cannot distinguish between datasets
                differing by one sample with &gt;99.9% confidence.
              </p>
            </div>

            {/* Communication Efficiency */}
            <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h3 className="mb-4 text-sm font-semibold" style={{ color: C.text }}>
                Communication Efficiency
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Compression Method', value: 'Top-k Sparsification' },
                  { label: 'Compression Ratio', value: '6.7x' },
                  { label: 'Bytes per Round', value: '8.42 MB' },
                  { label: 'Uncompressed Model', value: '56.0 MB' },
                  { label: 'Total (10 rounds)', value: '0.42 GB' },
                  { label: 'Est. Bandwidth', value: '4.2 Mbps' },
                  { label: 'Time per Round', value: '2.1 min' },
                ].map((c) => (
                  <div key={c.label} className="flex items-center justify-between text-xs">
                    <span style={{ color: C.muted }}>{c.label}</span>
                    <span className="font-mono font-medium" style={{ color: C.text }}>
                      {c.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-md p-3" style={{ backgroundColor: '#3B82F610', border: '1px solid #3B82F620' }}>
                <p className="text-[11px] font-medium" style={{ color: C.blue }}>
                  Gradient compression retained top 15% magnitude gradients, achieving
                  6.7x reduction with negligible accuracy loss.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Interoperability & Compliance ────────────────── */}
      <div className="mb-6 rounded-xl p-5" style={{ backgroundColor: C.cardBg, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="mb-4 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${C.purple}18` }}
          >
            <Shield size={20} style={{ color: C.purple }} />
          </div>
          <div>
            <h2 className="text-base font-semibold" style={{ color: C.text }}>
              Interoperabilitate &amp; Conformitate
            </h2>
            <p className="text-xs" style={{ color: C.muted }}>
              Standarde, certificari si compatibilitate sistem
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'LIS/LIMS', desc: 'Compatibilitate sisteme informatice laborator', color: C.blue },
            { label: 'PACS', desc: 'Integrare sisteme arhivare imagini', color: C.teal },
            { label: 'HL7 FHIR R4', desc: 'Standard de interoperabilitate', color: C.green },
            { label: 'EHDS', desc: 'European Health Data Space alignment', color: C.accent },
            { label: 'IVDR', desc: 'Marcaj CE conform Regulamentului (UE) 2017/746', color: C.red },
            { label: 'AI Act', desc: 'Transparenta si explicabilitate conform EU AI Act', color: C.purple },
            { label: 'SaaS', desc: 'Model cloud - acces fara investitii hardware', color: C.cyan },
            { label: 'Invatare Federativa', desc: 'Antrenament local, fara transfer date pacienti, conformitate GDPR', color: C.orange },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 rounded-lg border p-3"
              style={{ borderColor: C.border, backgroundColor: `${item.color}06` }}
            >
              <div
                className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md"
                style={{ backgroundColor: `${item.color}18` }}
              >
                <Shield size={14} style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-xs font-semibold" style={{ color: C.text }}>
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug" style={{ color: C.muted }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg p-3" style={{ backgroundColor: '#3B82F608', border: `1px solid ${C.border}` }}>
          <p className="text-[11px] leading-relaxed" style={{ color: C.muted }}>
            <strong style={{ color: C.textSecondary }}>Nota metodologica:</strong>{' '}
            Sursa date initiale: CPTAC (108 cazuri adenocarcinom pulmonar). Modele fundationale: UNI, H-Optimus 0, CONCH, Phikon.
            Pre-procesare: TRIDENT toolkit, segmentare DeepLabV3, patch-uri 256x256px la 20x.
          </p>
        </div>
      </div>

      {/* ── Footer ──────────────────────────────────────── */}
      <div className="mt-6 text-center text-xs" style={{ color: C.muted }}>
        LUNGEX &bull; Multimodal AI-Powered Lung Cancer Diagnostics Platform &bull; Federated Learning Network
      </div>
    </div>
  );
};

export default AdminDashboard;
