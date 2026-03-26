import React, { useState } from 'react';
import {
  Activity,
  Target,
  Clock,
  Shield,
  TrendingUp,
  TrendingDown,
  Wifi,
  RefreshCw,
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
} from 'recharts';
import {
  mockPatients,
  mockFederatedRounds,
  mockCenters,
  mockAuditLog,
} from '../../data/mockData';

// ── Color tokens ────────────────────────────────────────────
const C = {
  primary: '#1F4E79',
  accent: '#F2C94C',
  cardBg: '#1A2332',
  text: '#E8EDF3',
  muted: '#8899AA',
  bg: '#0F1923',
  green: '#27AE60',
  blue: '#2D9CDB',
  yellow: '#F2C94C',
  gray: '#636E7B',
  red: '#E74C3C',
  purple: '#9B59B6',
} as const;

// ── KPI data ────────────────────────────────────────────────
const kpis = [
  {
    label: 'Total cazuri procesate',
    value: '250',
    icon: Activity,
    trend: '+12%',
    trendUp: true,
    accentColor: C.blue,
  },
  {
    label: 'Acuratețe model',
    value: '91.2%',
    icon: Target,
    trend: '+2.4%',
    trendUp: true,
    accentColor: C.green,
  },
  {
    label: 'Timp mediu procesare',
    value: '4.2 min',
    icon: Clock,
    trend: '-0.8 min',
    trendUp: true,
    accentColor: C.accent,
  },
  {
    label: 'Uptime sistem',
    value: '99.7%',
    icon: Shield,
    trend: '+0.1%',
    trendUp: true,
    accentColor: C.purple,
  },
];

// ── Status badge colors ─────────────────────────────────────
const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  completed: { bg: 'bg-emerald-900/40', text: 'text-emerald-400', label: 'Completat' },
  processing: { bg: 'bg-blue-900/40', text: 'text-blue-400', label: 'Procesare' },
  review: { bg: 'bg-yellow-900/40', text: 'text-yellow-400', label: 'Revizuire' },
  pending: { bg: 'bg-gray-700/40', text: 'text-gray-400', label: 'Așteptare' },
};

// ── Romania SVG map coordinates ─────────────────────────────
// Approximate pixel positions for cities on the SVG viewBox 0 0 400 300
const cityPositions: Record<string, { x: number; y: number }> = {
  C1: { x: 260, y: 185 }, // București
  C2: { x: 175, y: 90 },  // Cluj-Napoca
  C3: { x: 100, y: 145 }, // Timișoara
  C4: { x: 320, y: 65 },  // Iași
  C5: { x: 330, y: 195 }, // Constanța
};

// ── Simplified Romania outline path ─────────────────────────
const romaniaPath =
  'M90,50 L120,30 L160,25 L200,20 L240,18 L280,25 L310,30 ' +
  'L340,45 L355,65 L360,90 L350,120 L345,150 L350,175 ' +
  'L355,195 L340,215 L320,225 L295,230 L270,225 L250,220 ' +
  'L230,225 L210,235 L190,240 L170,235 L150,225 L130,215 ' +
  'L110,200 L95,180 L80,160 L75,135 L78,110 L82,85 L85,65 Z';

// ── Chart tooltip ───────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg border px-4 py-3 shadow-xl"
      style={{
        backgroundColor: C.cardBg,
        borderColor: '#2A3A4E',
      }}
    >
      <p className="mb-2 text-sm font-semibold" style={{ color: C.text }}>
        Runda {label}
      </p>
      {payload.map((entry: any) => (
        <p key={entry.name} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {(entry.value * 100).toFixed(1)}%
        </p>
      ))}
    </div>
  );
};

// ── Map tooltip component ───────────────────────────────────
interface MapTooltipProps {
  center: typeof mockCenters[0];
  x: number;
  y: number;
}

const MapTooltip: React.FC<MapTooltipProps> = ({ center, x, y }) => (
  <div
    className="pointer-events-none absolute z-50 rounded-lg border px-3 py-2 shadow-xl"
    style={{
      left: x + 15,
      top: y - 30,
      backgroundColor: C.cardBg,
      borderColor: '#2A3A4E',
      minWidth: 180,
    }}
  >
    <p className="text-sm font-semibold" style={{ color: C.text }}>
      {center.name}
    </p>
    <p className="text-xs" style={{ color: C.muted }}>
      Cazuri: {center.cases} &bull; Ultima sincronizare: {center.lastSync.split(' ')[1]}
    </p>
    <span
      className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{
        backgroundColor: center.status === 'online' ? '#27AE6020' : '#F2C94C20',
        color: center.status === 'online' ? C.green : C.yellow,
      }}
    >
      {center.status === 'online' ? (
        <Wifi size={10} />
      ) : (
        <RefreshCw size={10} className="animate-spin" />
      )}
      {center.status === 'online' ? 'Online' : 'Sincronizare'}
    </span>
  </div>
);

// ── Inline keyframes for pulse animation ────────────────────
const pulseKeyframes = `
@keyframes centerPulse {
  0% { r: 6; opacity: 1; }
  50% { r: 12; opacity: 0.3; }
  100% { r: 6; opacity: 1; }
}
`;

// ═══════════════════════════════════════════════════════════════
// Main Dashboard Component
// ═══════════════════════════════════════════════════════════════
const AdminDashboard: React.FC = () => {
  const [hoveredCenter, setHoveredCenter] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Prepare chart data with rounded values for consistency
  const chartData = mockFederatedRounds.map((r) => ({
    round: r.round,
    Accuracy: +r.accuracy.toFixed(4),
    'AUC-ROC': +r.aucRoc.toFixed(4),
    Sensitivity: +r.sensitivity.toFixed(4),
    Specificity: +r.specificity.toFixed(4),
  }));

  return (
    <div className="min-h-screen w-full p-6" style={{ backgroundColor: C.bg }}>
      <style>{pulseKeyframes}</style>

      {/* ── Header ───────────────────────────────────── */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: C.text }}>
            LUNGEX &mdash; Panou de Administrare
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Monitorizare Federated Learning &bull; Toate datele sunt sintetice
          </p>
        </div>
        <div
          className="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
          style={{ backgroundColor: '#27AE6018', color: C.green }}
        >
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Sistem Activ &bull; 5 Centre Conectate
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────── */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="relative overflow-hidden rounded-xl border-l-4 p-5"
              style={{
                backgroundColor: C.cardBg,
                borderLeftColor: kpi.accentColor,
              }}
            >
              {/* faint icon watermark */}
              <Icon
                size={72}
                className="pointer-events-none absolute -right-2 -top-2 opacity-[0.04]"
                style={{ color: kpi.accentColor }}
              />

              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider" style={{ color: C.muted }}>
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

              <div className="mt-3 flex items-center gap-1 text-xs" style={{ color: kpi.trendUp ? C.green : C.red }}>
                {kpi.trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span className="font-medium">{kpi.trend}</span>
                <span style={{ color: C.muted }}>vs. luna anterioară</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Two‑column: Chart + Map ──────────────────── */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Federated Learning Chart */}
        <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg }}>
          <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
            Progres Federated Learning
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4E" />
              <XAxis
                dataKey="round"
                stroke={C.muted}
                tick={{ fontSize: 11, fill: C.muted }}
                label={{ value: 'Rundă', position: 'insideBottom', offset: -2, fill: C.muted, fontSize: 11 }}
              />
              <YAxis
                stroke={C.muted}
                tick={{ fontSize: 11, fill: C.muted }}
                domain={[0.55, 1]}
                tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 11, color: C.muted, paddingTop: 8 }}
              />
              <Line
                type="monotone"
                dataKey="Accuracy"
                stroke="#2D9CDB"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="AUC-ROC"
                stroke="#27AE60"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="Sensitivity"
                stroke="#F2C94C"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="Specificity"
                stroke="#9B59B6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Romania Map with Centers */}
        <div className="relative rounded-xl p-5" style={{ backgroundColor: C.cardBg }}>
          <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
            Centre Federate &mdash; România
          </h2>

          <div className="relative">
            <svg
              viewBox="0 0 420 280"
              className="h-auto w-full"
              style={{ maxHeight: 300 }}
            >
              {/* Romania outline */}
              <path
                d={romaniaPath}
                fill="none"
                stroke={C.primary}
                strokeWidth="1.5"
                opacity="0.5"
              />
              {/* Filled area */}
              <path d={romaniaPath} fill={C.primary} opacity="0.08" />

              {/* Center dots */}
              {mockCenters.map((center) => {
                const pos = cityPositions[center.id];
                if (!pos) return null;
                const dotColor = center.status === 'online' ? C.green : C.yellow;

                return (
                  <g key={center.id}>
                    {/* Pulse ring for online */}
                    {center.status === 'online' && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="6"
                        fill="none"
                        stroke={dotColor}
                        strokeWidth="1.5"
                        opacity="0.6"
                        style={{
                          animation: 'centerPulse 2s ease-in-out infinite',
                          transformOrigin: `${pos.x}px ${pos.y}px`,
                        }}
                      />
                    )}
                    {/* Syncing rotation ring */}
                    {center.status === 'syncing' && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="10"
                        fill="none"
                        stroke={dotColor}
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        opacity="0.5"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from={`0 ${pos.x} ${pos.y}`}
                          to={`360 ${pos.x} ${pos.y}`}
                          dur="3s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    {/* Main dot */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r="5"
                      fill={dotColor}
                      className="cursor-pointer"
                      onMouseEnter={(e) => {
                        const svgRect = (e.target as SVGElement).closest('svg')?.getBoundingClientRect();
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
                      x={pos.x}
                      y={pos.y + 18}
                      textAnchor="middle"
                      fill={C.muted}
                      fontSize="9"
                      fontFamily="inherit"
                    >
                      {center.name.replace('OncoTeam ', '')}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Map tooltip */}
            {hoveredCenter && (() => {
              const center = mockCenters.find((c) => c.id === hoveredCenter);
              if (!center) return null;
              return (
                <MapTooltip center={center} x={tooltipPos.x} y={tooltipPos.y} />
              );
            })()}
          </div>

          {/* Legend */}
          <div className="mt-3 flex items-center gap-5 text-xs" style={{ color: C.muted }}>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C.green }} />
              Online
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C.yellow }} />
              Sincronizare
            </span>
          </div>
        </div>
      </div>

      {/* ── Recent Cases Table ────────────────────────── */}
      <div className="mb-6 rounded-xl p-5" style={{ backgroundColor: C.cardBg }}>
        <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
          Cazuri Recente
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #2A3A4E' }}>
                {['ID', 'Vârstă', 'Sex', 'Histologie', 'Stadiu', 'Status', 'Data'].map((h) => (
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
              {mockPatients.map((p) => {
                const s = statusConfig[p.status];
                return (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-white/[0.02]"
                    style={{ borderBottom: '1px solid #1E2D3D' }}
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium" style={{ color: C.accent }}>
                      {p.id}
                    </td>
                    <td className="px-4 py-3" style={{ color: C.text }}>
                      {p.age}
                    </td>
                    <td className="px-4 py-3" style={{ color: C.text }}>
                      {p.sex}
                    </td>
                    <td className="px-4 py-3" style={{ color: C.text }}>
                      {p.histology}
                    </td>
                    <td className="px-4 py-3 font-medium" style={{ color: C.text }}>
                      {p.stage}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}
                      >
                        {s.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs" style={{ color: C.muted }}>
                      {p.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Blockchain Audit Trail ────────────────────── */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.cardBg }}>
        <h2 className="mb-4 text-base font-semibold" style={{ color: C.text }}>
          Audit Trail Blockchain
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #2A3A4E' }}>
                {['Timestamp', 'Acțiune', 'Nod', 'Hash', 'Detalii'].map((h) => (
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
              {mockAuditLog.map((entry, i) => (
                <tr
                  key={i}
                  className="transition-colors hover:bg-white/[0.02]"
                  style={{ borderBottom: '1px solid #1E2D3D' }}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs" style={{ color: C.muted }}>
                    {entry.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor:
                          entry.action === 'Model Update'
                            ? '#2D9CDB18'
                            : entry.action === 'Data Sync'
                              ? '#27AE6018'
                              : entry.action === 'Validation'
                                ? '#9B59B618'
                                : '#F2C94C18',
                        color:
                          entry.action === 'Model Update'
                            ? C.blue
                            : entry.action === 'Data Sync'
                              ? C.green
                              : entry.action === 'Validation'
                                ? C.purple
                                : C.yellow,
                      }}
                    >
                      {entry.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: C.text }}>
                    {entry.node}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: C.accent }}>
                    {entry.hash}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: C.muted }}>
                    {entry.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Footer ───────────────────────────────────── */}
      <div className="mt-6 text-center text-xs" style={{ color: C.muted }}>
        LUNGEX TRL4 Demo &bull; Date sintetice &bull; Doar pentru cercetare
      </div>
    </div>
  );
};

export default AdminDashboard;
