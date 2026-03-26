// ============================================================
// M2 - Transcriptomic Dashboard (MACE-Seq Gene Expression)
// LUNGEX TRL4 Demo — All data is synthetic.
// ============================================================

import React, { useState, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  LabelList,
} from 'recharts';
import {
  mockQCMetrics,
  mockGeneExpression,
  type GeneExpression,
} from '../../data/mockData';

// ── Color tokens ────────────────────────────────────────────
const C = {
  bg: '#1A2332',
  bgDeep: '#141C28',
  card: '#1E2A3A',
  border: '#2A3A4E',
  text: '#E8EDF3',
  muted: '#8899AA',
  accent: '#F2C94C',
  red: '#E74C3C',
  blue: '#3498DB',
  green: '#2ECC71',
  gray: '#8899AA',
} as const;

// ── Helpers ─────────────────────────────────────────────────
const fmt = (n: number, d = 2) => n.toFixed(d);
const fmtPval = (p: number) => (p < 0.0001 ? p.toExponential(1) : fmt(p, 4));
const negLog10 = (p: number) => -Math.log10(Math.max(p, 1e-20));

// ── QC Metric Card ──────────────────────────────────────────
interface QCCardProps {
  icon: string;
  label: string;
  value: string;
  sub?: string;
}

const QCCard: React.FC<QCCardProps> = ({ icon, label, value, sub }) => (
  <div
    className="flex items-center gap-3 rounded-lg px-4 py-3 min-w-[150px]"
    style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
  >
    <span className="text-xl">{icon}</span>
    <div className="flex flex-col">
      <span className="text-xs font-medium tracking-wide uppercase" style={{ color: C.muted }}>
        {label}
      </span>
      <span className="text-lg font-bold leading-tight" style={{ color: C.text }}>
        {value}
      </span>
      {sub && (
        <span className="text-[10px]" style={{ color: C.muted }}>
          {sub}
        </span>
      )}
    </div>
  </div>
);

// ── QC Metrics Bar ──────────────────────────────────────────
const QCMetricsBar: React.FC = () => {
  const m = mockQCMetrics;
  return (
    <div className="flex flex-wrap gap-3">
      <QCCard icon="🧬" label="RIN Score" value={fmt(m.rin, 1)} sub="RNA Integrity" />
      <QCCard icon="📊" label="Total Reads" value={`${(m.totalReads / 1e6).toFixed(1)}M`} sub="MACE-Seq" />
      <QCCard icon="🎯" label="Mapping Rate" value={`${(m.mappingRate * 100).toFixed(1)}%`} />
      <QCCard icon="✅" label="Uniquely Mapped" value={`${(m.uniquelyMapped * 100).toFixed(1)}%`} />
      <QCCard icon="♻️" label="Duplicate Rate" value={`${(m.duplicateRate * 100).toFixed(1)}%`} />
      <QCCard icon="🔬" label="Genes Detected" value={m.genesDetected.toLocaleString()} />
    </div>
  );
};

// ── Volcano Plot ────────────────────────────────────────────
const SIGNIFICANCE_LINE = negLog10(0.05);

interface VolcanoPoint {
  gene: string;
  x: number;
  y: number;
  significant: boolean;
  size: number;
}

const VolcanoPlot: React.FC = () => {
  const points: VolcanoPoint[] = useMemo(
    () =>
      mockGeneExpression.map((g) => ({
        gene: g.gene,
        x: g.logFC,
        y: negLog10(g.adjPValue),
        significant: g.significant,
        size: g.significant ? 64 : 36,
      })),
    [],
  );

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload as VolcanoPoint;
    const src = mockGeneExpression.find((g) => g.gene === d.gene)!;
    return (
      <div
        className="rounded-lg px-3 py-2 text-xs shadow-lg"
        style={{ backgroundColor: '#0D1520', border: `1px solid ${C.border}`, color: C.text }}
      >
        <p className="font-bold text-sm" style={{ color: d.significant ? C.red : C.muted }}>
          {d.gene}
        </p>
        <p>log2FC: {fmt(src.logFC, 2)}</p>
        <p>adj. p-val: {fmtPval(src.adjPValue)}</p>
        <p>Expression: {src.expression}</p>
      </div>
    );
  };

  const renderLabel = (props: any) => {
    const { x, y, value } = props;
    const pt = points.find((p) => p.gene === value);
    if (!pt?.significant) return null;
    return (
      <text x={x} y={y - 10} textAnchor="middle" fill={C.text} fontSize={10} fontWeight={600}>
        {value}
      </text>
    );
  };

  return (
    <div
      className="rounded-xl p-5 flex flex-col"
      style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
    >
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Volcano Plot
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Differential expression: log2FC vs significance
      </p>
      <ResponsiveContainer width="100%" height={380}>
        <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis
            dataKey="x"
            type="number"
            name="log2FC"
            domain={[-5, 5]}
            tick={{ fill: C.muted, fontSize: 11 }}
            label={{ value: 'log2 Fold Change', position: 'insideBottom', offset: -10, fill: C.muted, fontSize: 11 }}
          />
          <YAxis
            dataKey="y"
            type="number"
            name="-log10(adj. p)"
            tick={{ fill: C.muted, fontSize: 11 }}
            label={{ value: '-log10(adj p-value)', angle: -90, position: 'insideLeft', offset: 10, fill: C.muted, fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Significance threshold */}
          <ReferenceLine
            y={SIGNIFICANCE_LINE}
            stroke={C.accent}
            strokeDasharray="6 3"
            label={{ value: 'p=0.05', fill: C.accent, fontSize: 10, position: 'right' }}
          />
          {/* FC thresholds */}
          <ReferenceLine x={-1} stroke={C.muted} strokeDasharray="4 4" />
          <ReferenceLine x={1} stroke={C.muted} strokeDasharray="4 4" />

          <Scatter data={points} fill={C.gray}>
            {points.map((p, i) => (
              <Cell
                key={i}
                fill={p.significant ? C.red : C.gray}
                fillOpacity={p.significant ? 0.9 : 0.45}
                r={Math.sqrt(p.size) / 2}
              />
            ))}
            <LabelList dataKey="gene" content={renderLabel} />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Gene Expression Heatmap ─────────────────────────────────
const HEATMAP_GENES = [
  'EGFR', 'KRAS', 'ALK', 'ROS1', 'RET', 'NTRK1',
  'MET', 'TP53', 'PIK3CA', 'BRAF', 'HER2', 'PD-L1',
];

function expressionColor(value: number, max: number): string {
  const t = Math.min(value / max, 1);
  if (t < 0.5) {
    const s = t / 0.5;
    const r = Math.round(52 + (255 - 52) * s);
    const g = Math.round(152 + (255 - 152) * s);
    const b = Math.round(219 + (255 - 219) * s);
    return `rgb(${r},${g},${b})`;
  }
  const s = (t - 0.5) / 0.5;
  const r = Math.round(255 - (255 - 231) * s);
  const g = Math.round(255 - (255 - 76) * s);
  const b = Math.round(255 - (255 - 60) * s);
  return `rgb(${r},${g},${b})`;
}

const Heatmap: React.FC = () => {
  const geneMap = useMemo(() => {
    const m = new Map<string, GeneExpression>();
    mockGeneExpression.forEach((g) => m.set(g.gene, g));
    return m;
  }, []);

  const maxExpr = useMemo(
    () =>
      Math.max(
        ...HEATMAP_GENES.map((g) => {
          const d = geneMap.get(g);
          return d ? Math.max(d.expression, d.referenceExpression) : 0;
        }),
      ),
    [geneMap],
  );

  return (
    <div
      className="rounded-xl p-5 flex flex-col"
      style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
    >
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Expression Heatmap
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Patient vs Reference (TPM)
      </p>

      {/* Column headers */}
      <div className="flex items-center mb-1">
        <div className="w-20" />
        <div className="flex-1 text-center text-[11px] font-semibold" style={{ color: C.text }}>
          Patient
        </div>
        <div className="flex-1 text-center text-[11px] font-semibold" style={{ color: C.text }}>
          Reference
        </div>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-[2px]">
        {HEATMAP_GENES.map((gene) => {
          const d = geneMap.get(gene);
          const patVal = d?.expression ?? 0;
          const refVal = d?.referenceExpression ?? 0;
          return (
            <div key={gene} className="flex items-center group">
              <div
                className="w-20 text-right pr-2 text-[11px] font-mono font-semibold truncate"
                style={{ color: d?.significant ? C.text : C.muted }}
              >
                {gene}
              </div>
              <div
                className="flex-1 h-7 flex items-center justify-center text-[10px] font-bold rounded-l transition-opacity group-hover:opacity-80 cursor-default"
                style={{ backgroundColor: expressionColor(patVal, maxExpr), color: '#111' }}
                title={`${gene} Patient: ${patVal} TPM`}
              >
                {patVal}
              </div>
              <div
                className="flex-1 h-7 flex items-center justify-center text-[10px] font-bold rounded-r transition-opacity group-hover:opacity-80 cursor-default"
                style={{ backgroundColor: expressionColor(refVal, maxExpr), color: '#111' }}
                title={`${gene} Reference: ${refVal} TPM`}
              >
                {refVal}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 justify-center">
        <span className="text-[10px]" style={{ color: C.muted }}>Low</span>
        <div
          className="h-3 w-32 rounded"
          style={{
            background: `linear-gradient(to right, #3498DB, #FFFFFF, #E74C3C)`,
          }}
        />
        <span className="text-[10px]" style={{ color: C.muted }}>High</span>
      </div>
    </div>
  );
};

// ── Expression Comparison Bar Chart ─────────────────────────
const TARGET_GENES = ['EGFR', 'KRAS', 'ALK', 'ROS1', 'MET', 'HER2', 'PD-L1'];

const ExpressionBarChart: React.FC = () => {
  const data = useMemo(
    () =>
      TARGET_GENES.map((gene) => {
        const d = mockGeneExpression.find((g) => g.gene === gene);
        return {
          gene,
          patient: d?.expression ?? 0,
          reference: d?.referenceExpression ?? 0,
        };
      }),
    [],
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        className="rounded-lg px-3 py-2 text-xs shadow-lg"
        style={{ backgroundColor: '#0D1520', border: `1px solid ${C.border}`, color: C.text }}
      >
        <p className="font-bold text-sm mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: {p.value} TPM
          </p>
        ))}
      </div>
    );
  };

  return (
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
    >
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Expression Comparison
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Patient vs Reference expression for target genes (TPM)
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="gene" tick={{ fill: C.muted, fontSize: 11 }} />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} label={{ value: 'TPM', angle: -90, position: 'insideLeft', fill: C.muted, fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, color: C.muted }} />
          <Bar dataKey="patient" name="Patient" fill={C.blue} radius={[3, 3, 0, 0]} />
          <Bar dataKey="reference" name="Reference" fill="#556677" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Differential Expression Table ───────────────────────────
type SortKey = 'gene' | 'logFC' | 'pValue' | 'adjPValue' | 'expression' | 'referenceExpression';
type SortDir = 'asc' | 'desc';

const StatusBadge: React.FC<{ gene: GeneExpression }> = ({ gene }) => {
  if (!gene.significant) {
    return <span className="text-xs px-2 py-0.5 rounded" style={{ color: C.muted, backgroundColor: '#253040' }}>NS</span>;
  }
  if (gene.logFC > 0) {
    return (
      <span className="text-xs px-2 py-0.5 rounded font-semibold" style={{ color: '#166534', backgroundColor: '#22c55e22' }}>
        ↑ Up
      </span>
    );
  }
  return (
    <span className="text-xs px-2 py-0.5 rounded font-semibold" style={{ color: '#991b1b', backgroundColor: '#ef444422' }}>
      ↓ Down
    </span>
  );
};

const DETable: React.FC = () => {
  const [sortKey, setSortKey] = useState<SortKey>('adjPValue');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = useMemo(() => {
    const arr = [...mockGeneExpression];
    arr.sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      if (typeof av === 'string') return sortDir === 'asc' ? (av as string).localeCompare(bv as string) : (bv as string).localeCompare(av as string);
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return arr;
  }, [sortKey, sortDir]);

  const toggle = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const thClass = 'px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide cursor-pointer select-none hover:opacity-80';
  const arrow = (key: SortKey) => (sortKey === key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '');

  return (
    <div
      className="rounded-xl p-5 overflow-x-auto"
      style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
    >
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Differential Expression Table
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Click column headers to sort
      </p>
      <table className="w-full text-xs" style={{ color: C.text }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('gene')}>
              Gene{arrow('gene')}
            </th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('logFC')}>
              log2FC{arrow('logFC')}
            </th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('pValue')}>
              p-value{arrow('pValue')}
            </th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('adjPValue')}>
              adj. p-value{arrow('adjPValue')}
            </th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('expression')}>
              Expression{arrow('expression')}
            </th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('referenceExpression')}>
              Reference{arrow('referenceExpression')}
            </th>
            <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((g) => (
            <tr
              key={g.gene}
              className="transition-colors"
              style={{
                borderBottom: `1px solid ${C.border}`,
                backgroundColor: g.significant ? '#E74C3C08' : 'transparent',
              }}
            >
              <td className="px-3 py-2 font-mono font-bold" style={{ color: g.significant ? C.text : C.muted }}>
                {g.gene}
              </td>
              <td className="px-3 py-2 font-mono" style={{ color: g.logFC > 0 ? C.green : g.logFC < 0 ? C.red : C.muted }}>
                {g.logFC > 0 ? '+' : ''}{fmt(g.logFC, 2)}
              </td>
              <td className="px-3 py-2 font-mono">{fmtPval(g.pValue)}</td>
              <td className="px-3 py-2 font-mono" style={{ color: g.adjPValue < 0.05 ? C.accent : C.muted }}>
                {fmtPval(g.adjPValue)}
              </td>
              <td className="px-3 py-2 font-mono">{g.expression}</td>
              <td className="px-3 py-2 font-mono">{g.referenceExpression}</td>
              <td className="px-3 py-2">
                <StatusBadge gene={g} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ── Main Dashboard Component ────────────────────────────────
const TranscriptomicDashboard: React.FC = () => {
  const sigCount = mockGeneExpression.filter((g) => g.significant).length;
  const totalCount = mockGeneExpression.length;

  return (
    <div className="min-h-screen p-6 space-y-6" style={{ backgroundColor: C.bgDeep, color: C.text }}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Transcriptomic Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: C.muted }}>
            MACE-Seq Gene Expression Analysis &mdash; Patient LUNGEX-2026-0001
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="text-xs px-3 py-1.5 rounded-full font-semibold"
            style={{ backgroundColor: '#E74C3C22', color: C.red }}
          >
            {sigCount} / {totalCount} genes significant
          </span>
          <span
            className="text-xs px-3 py-1.5 rounded-full font-semibold"
            style={{ backgroundColor: '#F2C94C22', color: C.accent }}
          >
            MACE-Seq v2.1
          </span>
        </div>
      </div>

      {/* QC Metrics */}
      <QCMetricsBar />

      {/* Main row: Volcano + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <VolcanoPlot />
        </div>
        <div className="lg:col-span-2">
          <Heatmap />
        </div>
      </div>

      {/* Expression Bar Chart */}
      <ExpressionBarChart />

      {/* Differential Expression Table */}
      <DETable />

      {/* Footer note */}
      <p className="text-center text-[10px] pt-2 pb-4" style={{ color: C.muted }}>
        LUNGEX TRL4 Demo &mdash; Synthetic data only. Not for clinical use.
      </p>
    </div>
  );
};

export default TranscriptomicDashboard;
