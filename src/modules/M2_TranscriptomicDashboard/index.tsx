// ============================================================
// M2 - Transcriptomic Dashboard (MACE-Seq Gene Expression)
// LUNGEX Platform — RNA-seq expression analysis module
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
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LabelList,
} from 'recharts';
import {
  ChevronDown,
  ChevronUp,
  Activity,
  Dna,
  BarChart3,
  Target,
  Shield,
  Microscope,
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Info,
  Search,
} from 'lucide-react';

// ── Color tokens (LUNGEX scheme) ────────────────────────────
const C = {
  primary: '#1F4E79',
  accent: '#F2C94C',
  bg: '#0F1724',
  surface: '#1A2332',
  card: '#1E2A3A',
  border: '#2A3A4E',
  borderLight: '#354B65',
  text: '#E8EDF3',
  textSecondary: '#B0BEC5',
  muted: '#7A8FA0',
  red: '#EF4444',
  redSoft: '#DC2626',
  green: '#22C55E',
  greenSoft: '#16A34A',
  blue: '#3B82F6',
  orange: '#F59E0B',
  purple: '#A78BFA',
  cyan: '#06B6D4',
} as const;

// ── Patient cohort (first 20 for selector) ──────────────────
const PATIENT_COHORT = [
  { case_id: 'LUNGEX-0001', age: 67, sex: 'M', stage: 'IIB', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0002', age: 72, sex: 'M', stage: 'IIIA', histology: 'Squamous', center: 'Cluj' },
  { case_id: 'LUNGEX-0003', age: 58, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Timisoara' },
  { case_id: 'LUNGEX-0004', age: 71, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Iasi' },
  { case_id: 'LUNGEX-0005', age: 63, sex: 'M', stage: 'IIIB', histology: 'Squamous', center: 'Oradea' },
  { case_id: 'LUNGEX-0006', age: 55, sex: 'F', stage: 'IA', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0007', age: 68, sex: 'M', stage: 'IIA', histology: 'Adenocarcinoma', center: 'Cluj' },
  { case_id: 'LUNGEX-0008', age: 74, sex: 'M', stage: 'IIIA', histology: 'Large Cell', center: 'Timisoara' },
  { case_id: 'LUNGEX-0009', age: 49, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0010', age: 66, sex: 'M', stage: 'IIB', histology: 'Squamous', center: 'Iasi' },
  { case_id: 'LUNGEX-0011', age: 61, sex: 'F', stage: 'IIIA', histology: 'Adenocarcinoma', center: 'Oradea' },
  { case_id: 'LUNGEX-0012', age: 70, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Cluj' },
  { case_id: 'LUNGEX-0013', age: 57, sex: 'F', stage: 'IIA', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0014', age: 75, sex: 'M', stage: 'IIIB', histology: 'Squamous', center: 'Timisoara' },
  { case_id: 'LUNGEX-0015', age: 52, sex: 'F', stage: 'IA', histology: 'Adenocarcinoma', center: 'Iasi' },
  { case_id: 'LUNGEX-0016', age: 69, sex: 'M', stage: 'IIB', histology: 'Adenocarcinoma', center: 'Oradea' },
  { case_id: 'LUNGEX-0017', age: 64, sex: 'F', stage: 'IIIA', histology: 'Large Cell', center: 'Bucharest' },
  { case_id: 'LUNGEX-0018', age: 73, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Cluj' },
  { case_id: 'LUNGEX-0019', age: 56, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Timisoara' },
  { case_id: 'LUNGEX-0020', age: 62, sex: 'M', stage: 'IIA', histology: 'Squamous', center: 'Iasi' },
];

// ── QC Parameters for LUNGEX-0001 ──────────────────────────
const QC_METRICS = {
  rin: 7.8,
  totalReads: 48300000,
  mappedReadsPct: 92.3,
  genesDetected: 18923,
  rrnaContamination: 1.2,
  mrnaPct: 78.5,
};

// ── Top 20 DEGs for LUNGEX-0001 ─────────────────────────────
interface DEG {
  rank: number;
  gene: string;
  log2FC: number;
  pValue: number;
  adjPValue: number;
  baselineExpr: number;
  tumorExpr: number;
  pathway: string;
}

const TOP_20_DEGS: DEG[] = [
  { rank: 1,  gene: 'EGFR',    log2FC: 4.8,  pValue: 2.3e-45, adjPValue: 1.2e-44, baselineExpr: 120.5, tumorExpr: 1890.3, pathway: 'EGFR/MAPK signaling' },
  { rank: 2,  gene: 'KRAS',    log2FC: 2.3,  pValue: 1.8e-32, adjPValue: 4.5e-31, baselineExpr: 45.2,  tumorExpr: 189.5,  pathway: 'EGFR/MAPK signaling' },
  { rank: 3,  gene: 'ERBB2',   log2FC: 1.9,  pValue: 3.4e-28, adjPValue: 5.6e-27, baselineExpr: 28.3,  tumorExpr: 121.6,  pathway: 'HER2/PI3K signaling' },
  { rank: 4,  gene: 'PIK3CA',  log2FC: 2.1,  pValue: 7.2e-35, adjPValue: 1.8e-33, baselineExpr: 52.8,  tumorExpr: 235.2,  pathway: 'PI3K/AKT signaling' },
  { rank: 5,  gene: 'AKT1',    log2FC: 1.8,  pValue: 2.6e-26, adjPValue: 3.2e-25, baselineExpr: 78.4,  tumorExpr: 312.5,  pathway: 'PI3K/AKT signaling' },
  { rank: 6,  gene: 'CCND1',   log2FC: 3.2,  pValue: 1.4e-38, adjPValue: 3.5e-37, baselineExpr: 35.2,  tumorExpr: 580.4,  pathway: 'Cell cycle (G1/S transition)' },
  { rank: 7,  gene: 'CDK4',    log2FC: 2.5,  pValue: 8.3e-33, adjPValue: 1.7e-31, baselineExpr: 42.1,  tumorExpr: 288.3,  pathway: 'Cell cycle regulation' },
  { rank: 8,  gene: 'RB1',     log2FC: -1.5, pValue: 5.2e-22, adjPValue: 7.8e-21, baselineExpr: 125.6, tumorExpr: 47.3,   pathway: 'p53 pathway' },
  { rank: 9,  gene: 'TP53',    log2FC: -0.8, pValue: 2.1e-18, adjPValue: 2.8e-17, baselineExpr: 98.4,  tumorExpr: 52.1,   pathway: 'p53 pathway' },
  { rank: 10, gene: 'MDM2',    log2FC: 1.2,  pValue: 4.3e-19, adjPValue: 6.7e-18, baselineExpr: 62.8,  tumorExpr: 152.3,  pathway: 'p53 inhibition' },
  { rank: 11, gene: 'CDKN1A',  log2FC: 0.6,  pValue: 1.2e-14, adjPValue: 1.5e-13, baselineExpr: 88.3,  tumorExpr: 125.4,  pathway: 'p53 response' },
  { rank: 12, gene: 'CCNE1',   log2FC: 2.8,  pValue: 3.1e-36, adjPValue: 6.2e-35, baselineExpr: 39.2,  tumorExpr: 415.7,  pathway: 'Cell cycle progression' },
  { rank: 13, gene: 'E2F1',    log2FC: 2.4,  pValue: 1.5e-31, adjPValue: 2.8e-30, baselineExpr: 71.5,  tumorExpr: 427.3,  pathway: 'Transcription regulation' },
  { rank: 14, gene: 'MYC',     log2FC: 2.9,  pValue: 2.7e-37, adjPValue: 5.4e-36, baselineExpr: 28.6,  tumorExpr: 469.2,  pathway: 'Oncogenic drivers' },
  { rank: 15, gene: 'WNT3',    log2FC: 2.1,  pValue: 8.9e-29, adjPValue: 1.3e-27, baselineExpr: 18.4,  tumorExpr: 138.5,  pathway: 'Wnt/Beta-catenin signaling' },
  { rank: 16, gene: 'CTNNB1',  log2FC: 1.7,  pValue: 4.2e-24, adjPValue: 5.9e-23, baselineExpr: 95.2,  tumorExpr: 325.8,  pathway: 'Wnt/Beta-catenin signaling' },
  { rank: 17, gene: 'TCF4',    log2FC: 1.5,  pValue: 1.8e-21, adjPValue: 2.4e-20, baselineExpr: 67.3,  tumorExpr: 245.6,  pathway: 'Wnt signaling' },
  { rank: 18, gene: 'VEGFA',   log2FC: 3.5,  pValue: 5.1e-40, adjPValue: 1.3e-38, baselineExpr: 22.8,  tumorExpr: 538.4,  pathway: 'Angiogenesis' },
  { rank: 19, gene: 'HIF1A',   log2FC: 2.2,  pValue: 3.8e-30, adjPValue: 6.7e-29, baselineExpr: 41.2,  tumorExpr: 281.3,  pathway: 'Hypoxia signaling' },
  { rank: 20, gene: 'SERPINE1', log2FC: 2.6,  pValue: 7.4e-34, adjPValue: 1.6e-32, baselineExpr: 19.5,  tumorExpr: 358.7,  pathway: 'Angiogenesis/EMT' },
];

// ── Pathway Activation Data ─────────────────────────────────
interface PathwayData {
  name: string;
  score: number;
  status: string;
  keyGenes: string[];
  interpretation: string;
}

const PATHWAY_ACTIVATION: PathwayData[] = [
  { name: 'EGFR/MAPK', score: 0.92, status: 'Highly Activated', keyGenes: ['EGFR', 'KRAS', 'RAF1', 'ERK1', 'ERK2'], interpretation: 'Strong EGFR-driven MAPK pathway activation consistent with EGFR mutation status' },
  { name: 'Cell Cycle', score: 0.88, status: 'Highly Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CDK2'], interpretation: 'Strong cell cycle progression signature with G1/S transition activation' },
  { name: 'Angiogenesis', score: 0.82, status: 'Activated', keyGenes: ['VEGFA', 'HIF1A', 'ANGPT2', 'FLT1'], interpretation: 'Robust vascularization signals' },
  { name: 'PI3K/AKT', score: 0.78, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN', 'GSK3B'], interpretation: 'Moderate PI3K/AKT pathway activation' },
  { name: 'Wnt', score: 0.65, status: 'Activated', keyGenes: ['CTNNB1', 'TCF4', 'WNT3', 'LEF1'], interpretation: 'Wnt/Beta-catenin signaling moderately activated' },
  { name: 'p53', score: 0.35, status: 'Partially Inactivated', keyGenes: ['TP53', 'RB1', 'MDM2', 'CDKN1A'], interpretation: 'p53-mediated checkpoint reduced but not completely absent' },
];

// ── Molecular Subtype ───────────────────────────────────────
const MOLECULAR_SUBTYPE = {
  primary: 'TRACERx_C1',
  confidence: 0.91,
  description: 'EGFR-mutant adeno with high MAPK/PI3K co-activation, elevated proliferation',
  similarCases: 28,
};

// ── Helpers ─────────────────────────────────────────────────
const fmt = (n: number, d = 2) => n.toFixed(d);
const fmtPval = (p: number) => p.toExponential(1);
const negLog10 = (p: number) => -Math.log10(Math.max(p, 1e-300));

const getStatusColor = (score: number) => {
  if (score >= 0.8) return C.red;
  if (score >= 0.6) return C.orange;
  if (score >= 0.4) return C.accent;
  return C.muted;
};

const getStatusLabel = (score: number) => {
  if (score >= 0.8) return 'High';
  if (score >= 0.6) return 'Moderate';
  if (score >= 0.4) return 'Low';
  return 'Suppressed';
};

// ── Patient Selector ────────────────────────────────────────
interface PatientSelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

const PatientSelector: React.FC<PatientSelectorProps> = ({ selectedId, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = PATIENT_COHORT.find(p => p.case_id === selectedId);

  const filtered = PATIENT_COHORT.filter(p =>
    p.case_id.toLowerCase().includes(search.toLowerCase()) ||
    p.histology.toLowerCase().includes(search.toLowerCase()) ||
    p.center.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-lg px-4 py-3 w-full transition-colors hover:brightness-110"
        style={{ backgroundColor: C.surface, border: `1px solid ${open ? C.accent : C.border}` }}
      >
        <Microscope size={18} style={{ color: C.accent }} />
        <div className="flex flex-col items-start flex-1">
          <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: C.muted }}>Active Case</span>
          <span className="text-sm font-bold" style={{ color: C.text }}>{selected?.case_id}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px]" style={{ color: C.muted }}>{selected?.histology} | Stage {selected?.stage}</span>
          <span className="text-[10px]" style={{ color: C.muted }}>{selected?.sex}, {selected?.age}y | {selected?.center}</span>
        </div>
        {open ? <ChevronUp size={16} style={{ color: C.muted }} /> : <ChevronDown size={16} style={{ color: C.muted }} />}
      </button>

      {open && (
        <div
          className="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-2xl z-50 max-h-80 overflow-hidden flex flex-col"
          style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
        >
          <div className="p-2 flex items-center gap-2" style={{ borderBottom: `1px solid ${C.border}` }}>
            <Search size={14} style={{ color: C.muted }} />
            <input
              type="text"
              placeholder="Search by ID, histology, or center..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-xs flex-1 outline-none"
              style={{ color: C.text }}
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-64">
            {filtered.map(p => (
              <button
                key={p.case_id}
                onClick={() => { onSelect(p.case_id); setOpen(false); setSearch(''); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-left transition-colors hover:brightness-125"
                style={{
                  backgroundColor: p.case_id === selectedId ? `${C.primary}33` : 'transparent',
                  borderBottom: `1px solid ${C.border}`,
                }}
              >
                <span className="text-xs font-mono font-bold" style={{ color: p.case_id === selectedId ? C.accent : C.text }}>
                  {p.case_id}
                </span>
                <span className="text-[10px]" style={{ color: C.muted }}>
                  {p.histology} | Stage {p.stage} | {p.sex}, {p.age}y | {p.center}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── QC Metrics Bar ──────────────────────────────────────────
const QCMetricsBar: React.FC = () => {
  const metrics = [
    { icon: <Dna size={16} />, label: 'RIN Score', value: fmt(QC_METRICS.rin, 1), sub: 'RNA Integrity', status: QC_METRICS.rin >= 7.0 ? 'pass' : 'warn' },
    { icon: <BarChart3 size={16} />, label: 'Total Reads', value: `${(QC_METRICS.totalReads / 1e6).toFixed(1)}M`, sub: 'MACE-Seq', status: 'pass' },
    { icon: <Target size={16} />, label: 'Mapped Reads', value: `${QC_METRICS.mappedReadsPct}%`, sub: 'Alignment rate', status: QC_METRICS.mappedReadsPct >= 90 ? 'pass' : 'warn' },
    { icon: <FlaskConical size={16} />, label: 'Genes Detected', value: QC_METRICS.genesDetected.toLocaleString(), sub: 'Unique genes', status: 'pass' },
    { icon: <Shield size={16} />, label: 'rRNA', value: `${QC_METRICS.rrnaContamination}%`, sub: 'Contamination', status: QC_METRICS.rrnaContamination <= 5 ? 'pass' : 'warn' },
    { icon: <Activity size={16} />, label: 'mRNA', value: `${QC_METRICS.mrnaPct}%`, sub: 'Enrichment', status: QC_METRICS.mrnaPct >= 70 ? 'pass' : 'warn' },
  ];

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <div className="flex items-center gap-2 mb-3">
        <CheckCircle2 size={14} style={{ color: C.green }} />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textSecondary }}>
          Sequencing Quality Control
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium ml-auto" style={{ backgroundColor: `${C.green}22`, color: C.green }}>
          All Metrics Passed
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {metrics.map(m => (
          <div
            key={m.label}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5"
            style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
          >
            <div className="flex-shrink-0" style={{ color: m.status === 'pass' ? C.accent : C.orange }}>
              {m.icon}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-medium uppercase tracking-wider truncate" style={{ color: C.muted }}>{m.label}</span>
              <span className="text-base font-bold leading-tight" style={{ color: C.text }}>{m.value}</span>
              <span className="text-[9px]" style={{ color: C.muted }}>{m.sub}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Volcano Plot ────────────────────────────────────────────
interface VolcanoPoint {
  gene: string;
  x: number;
  y: number;
  significant: boolean;
  upregulated: boolean;
}

const VolcanoPlot: React.FC = () => {
  const points: VolcanoPoint[] = useMemo(
    () =>
      TOP_20_DEGS.map(g => ({
        gene: g.gene,
        x: g.log2FC,
        y: negLog10(g.adjPValue),
        significant: g.adjPValue < 0.05 && Math.abs(g.log2FC) >= 1,
        upregulated: g.log2FC > 0,
      })),
    [],
  );

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload as VolcanoPoint;
    const src = TOP_20_DEGS.find(g => g.gene === d.gene)!;
    return (
      <div
        className="rounded-lg px-3 py-2.5 text-xs shadow-xl"
        style={{ backgroundColor: C.bg, border: `1px solid ${C.borderLight}`, color: C.text }}
      >
        <p className="font-bold text-sm mb-1" style={{ color: d.upregulated ? C.red : C.blue }}>
          {d.gene}
        </p>
        <div className="space-y-0.5">
          <p>log2FC: <span className="font-mono font-semibold">{src.log2FC > 0 ? '+' : ''}{fmt(src.log2FC)}</span></p>
          <p>adj. p-value: <span className="font-mono font-semibold">{fmtPval(src.adjPValue)}</span></p>
          <p>Baseline: <span className="font-mono">{src.baselineExpr} TPM</span></p>
          <p>Tumor: <span className="font-mono">{src.tumorExpr} TPM</span></p>
          <p style={{ color: C.muted }}>{src.pathway}</p>
        </div>
      </div>
    );
  };

  const renderLabel = (props: any) => {
    const { x, y, value } = props;
    const pt = points.find(p => p.gene === value);
    if (!pt?.significant) return null;
    return (
      <text x={x} y={y - 10} textAnchor="middle" fill={C.text} fontSize={9} fontWeight={600}>
        {value}
      </text>
    );
  };

  return (
    <div className="rounded-xl p-5 flex flex-col h-full" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold tracking-wide uppercase" style={{ color: C.accent }}>
          Volcano Plot
        </h3>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: C.red }} /> Upregulated</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: C.blue }} /> Downregulated</span>
          <span className="flex items-center gap-1" style={{ color: C.muted }}><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#556677' }} /> Not significant</span>
        </div>
      </div>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Differential gene expression: log2 fold change vs. statistical significance
      </p>
      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 30, bottom: 25, left: 15 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis
            dataKey="x"
            type="number"
            name="log2FC"
            domain={[-3, 6]}
            tick={{ fill: C.muted, fontSize: 10 }}
            label={{ value: 'log2 Fold Change', position: 'insideBottom', offset: -15, fill: C.muted, fontSize: 11 }}
          />
          <YAxis
            dataKey="y"
            type="number"
            name="-log10(adj. p)"
            tick={{ fill: C.muted, fontSize: 10 }}
            label={{ value: '-log10(adj p-value)', angle: -90, position: 'insideLeft', offset: 5, fill: C.muted, fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={-Math.log10(0.05)}
            stroke={C.accent}
            strokeDasharray="6 3"
            label={{ value: 'p = 0.05', fill: C.accent, fontSize: 9, position: 'right' }}
          />
          <ReferenceLine x={-1} stroke={C.muted} strokeDasharray="4 4" />
          <ReferenceLine x={1} stroke={C.muted} strokeDasharray="4 4" />
          <Scatter data={points} fill="#556677">
            {points.map((p, i) => (
              <Cell
                key={i}
                fill={p.significant ? (p.upregulated ? C.red : C.blue) : '#556677'}
                fillOpacity={p.significant ? 0.9 : 0.4}
                r={p.significant ? 5 : 3.5}
              />
            ))}
            <LabelList dataKey="gene" content={renderLabel} />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Expression Heatmap ──────────────────────────────────────
function heatmapColor(value: number, max: number): string {
  const t = Math.min(value / max, 1);
  // Low (dark blue) -> Mid (white) -> High (deep red)
  if (t < 0.33) {
    const s = t / 0.33;
    const r = Math.round(15 + 80 * s);
    const g = Math.round(23 + 100 * s);
    const b = Math.round(42 + 130 * s);
    return `rgb(${r},${g},${b})`;
  }
  if (t < 0.66) {
    const s = (t - 0.33) / 0.33;
    const r = Math.round(95 + 160 * s);
    const g = Math.round(123 + 100 * s);
    const b = Math.round(172 - 50 * s);
    return `rgb(${r},${g},${b})`;
  }
  const s = (t - 0.66) / 0.34;
  const r = Math.round(255 - 24 * s);
  const g = Math.round(223 - 155 * s);
  const b = Math.round(122 - 82 * s);
  return `rgb(${r},${g},${b})`;
}

const ExpressionHeatmap: React.FC = () => {
  const maxExpr = useMemo(
    () => Math.max(...TOP_20_DEGS.map(g => Math.max(g.baselineExpr, g.tumorExpr))),
    [],
  );

  return (
    <div className="rounded-xl p-5 flex flex-col h-full" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Expression Heatmap
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Baseline vs. tumor expression (TPM) for all 20 DEGs
      </p>

      {/* Column headers */}
      <div className="flex items-center mb-1.5">
        <div className="w-[72px]" />
        <div className="flex-1 text-center text-[10px] font-semibold uppercase tracking-wider" style={{ color: C.textSecondary }}>
          Baseline
        </div>
        <div className="flex-1 text-center text-[10px] font-semibold uppercase tracking-wider" style={{ color: C.textSecondary }}>
          Tumor
        </div>
        <div className="w-[48px] text-center text-[10px] font-semibold uppercase tracking-wider" style={{ color: C.textSecondary }}>
          FC
        </div>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-[1px] overflow-y-auto flex-1">
        {TOP_20_DEGS.map(g => {
          const fcColor = g.log2FC > 0 ? C.green : C.blue;
          return (
            <div key={g.gene} className="flex items-center group">
              <div
                className="w-[72px] text-right pr-2 text-[10px] font-mono font-bold truncate"
                style={{ color: C.text }}
              >
                {g.gene}
              </div>
              <div
                className="flex-1 h-[22px] flex items-center justify-center text-[9px] font-semibold transition-opacity group-hover:opacity-80 cursor-default"
                style={{ backgroundColor: heatmapColor(g.baselineExpr, maxExpr), color: g.baselineExpr > maxExpr * 0.4 ? '#111' : '#ddd' }}
                title={`${g.gene} Baseline: ${g.baselineExpr} TPM`}
              >
                {g.baselineExpr}
              </div>
              <div
                className="flex-1 h-[22px] flex items-center justify-center text-[9px] font-semibold transition-opacity group-hover:opacity-80 cursor-default"
                style={{ backgroundColor: heatmapColor(g.tumorExpr, maxExpr), color: g.tumorExpr > maxExpr * 0.4 ? '#111' : '#ddd' }}
                title={`${g.gene} Tumor: ${g.tumorExpr} TPM`}
              >
                {g.tumorExpr}
              </div>
              <div
                className="w-[48px] text-center text-[9px] font-mono font-bold"
                style={{ color: fcColor }}
              >
                {g.log2FC > 0 ? '+' : ''}{fmt(g.log2FC, 1)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 justify-center">
        <span className="text-[9px]" style={{ color: C.muted }}>Low expression</span>
        <div
          className="h-2.5 w-28 rounded"
          style={{ background: `linear-gradient(to right, #0F1724, #5F7BAC, #FFDF7A, #E74C3C)` }}
        />
        <span className="text-[9px]" style={{ color: C.muted }}>High expression</span>
      </div>
    </div>
  );
};

// ── Pathway Activation Panel ────────────────────────────────
const PathwayActivationPanel: React.FC = () => {
  const [selectedPathway, setSelectedPathway] = useState<PathwayData | null>(null);

  const radarData = PATHWAY_ACTIVATION.map(p => ({
    pathway: p.name,
    score: p.score * 100,
  }));

  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Pathway Activation State
      </h3>
      <p className="text-xs mb-4" style={{ color: C.muted }}>
        Computed activation scores for key oncogenic signaling pathways
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Radar Chart */}
        <div className="flex justify-center">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke={C.border} />
              <PolarAngleAxis
                dataKey="pathway"
                tick={{ fill: C.textSecondary, fontSize: 10 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: C.muted, fontSize: 9 }}
                tickCount={5}
              />
              <Radar
                name="Activation"
                dataKey="score"
                stroke={C.accent}
                fill={C.accent}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Horizontal bars */}
        <div className="flex flex-col gap-2.5">
          {PATHWAY_ACTIVATION.map(p => (
            <button
              key={p.name}
              onClick={() => setSelectedPathway(selectedPathway?.name === p.name ? null : p)}
              className="w-full text-left rounded-lg px-3 py-2 transition-colors"
              style={{
                backgroundColor: selectedPathway?.name === p.name ? `${C.primary}44` : C.bg,
                border: `1px solid ${selectedPathway?.name === p.name ? C.primary : C.border}`,
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold" style={{ color: C.text }}>{p.name}</span>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                    style={{
                      backgroundColor: `${getStatusColor(p.score)}22`,
                      color: getStatusColor(p.score),
                    }}
                  >
                    {getStatusLabel(p.score)}
                  </span>
                  <span className="text-xs font-mono font-bold" style={{ color: getStatusColor(p.score) }}>
                    {(p.score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${C.border}` }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${p.score * 100}%`,
                    backgroundColor: getStatusColor(p.score),
                  }}
                />
              </div>
              {selectedPathway?.name === p.name && (
                <div className="mt-2 text-[10px] space-y-1" style={{ color: C.textSecondary }}>
                  <p><span className="font-semibold" style={{ color: C.text }}>Status:</span> {p.status}</p>
                  <p><span className="font-semibold" style={{ color: C.text }}>Key genes:</span> {p.keyGenes.join(', ')}</p>
                  <p><span className="font-semibold" style={{ color: C.text }}>Interpretation:</span> {p.interpretation}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Molecular Subtype Assignment ────────────────────────────
const MolecularSubtypePanel: React.FC = () => (
  <div className="rounded-xl p-5" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
    <h3 className="text-sm font-semibold mb-3 tracking-wide uppercase" style={{ color: C.accent }}>
      Molecular Subtype Assignment
    </h3>
    <div className="flex flex-col sm:flex-row gap-4">
      {/* Subtype badge */}
      <div className="flex-shrink-0 flex flex-col items-center justify-center rounded-xl px-6 py-5" style={{ backgroundColor: `${C.primary}33`, border: `2px solid ${C.primary}` }}>
        <span className="text-[10px] uppercase tracking-wider font-medium mb-1" style={{ color: C.muted }}>Assigned Subtype</span>
        <span className="text-2xl font-black tracking-tight" style={{ color: C.accent }}>{MOLECULAR_SUBTYPE.primary}</span>
        <div className="flex items-center gap-1 mt-2">
          <span className="text-xs font-medium" style={{ color: C.textSecondary }}>Confidence:</span>
          <span className="text-sm font-bold" style={{ color: C.green }}>{(MOLECULAR_SUBTYPE.confidence * 100).toFixed(0)}%</span>
        </div>
        {/* Confidence bar */}
        <div className="w-full h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ backgroundColor: C.border }}>
          <div className="h-full rounded-full" style={{ width: `${MOLECULAR_SUBTYPE.confidence * 100}%`, backgroundColor: C.green }} />
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-center gap-2.5">
        <div className="flex items-start gap-2">
          <Info size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.blue }} />
          <div>
            <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Description</span>
            <p className="text-xs mt-0.5" style={{ color: C.text }}>{MOLECULAR_SUBTYPE.description}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Activity size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.purple }} />
          <div>
            <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Cohort Similarity</span>
            <p className="text-xs mt-0.5" style={{ color: C.text }}>
              {MOLECULAR_SUBTYPE.similarCases} similar cases identified in the 250-patient cohort (11.2%)
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.orange }} />
          <div>
            <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Dominant Pathways</span>
            <p className="text-xs mt-0.5" style={{ color: C.text }}>
              EGFR/MAPK (92%), Cell Cycle (88%), Angiogenesis (82%)
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ── DEG Table ───────────────────────────────────────────────
type SortKey = keyof DEG;
type SortDir = 'asc' | 'desc';

const DEGTable: React.FC = () => {
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = useMemo(() => {
    const arr = [...TOP_20_DEGS];
    arr.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return arr;
  }, [sortKey, sortDir]);

  const toggle = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir(key === 'gene' || key === 'pathway' ? 'asc' : 'asc'); }
  };

  const arrow = (key: SortKey) => (sortKey === key ? (sortDir === 'asc' ? ' \u25B2' : ' \u25BC') : '');

  const thClass = 'px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide cursor-pointer select-none hover:opacity-80 whitespace-nowrap';

  return (
    <div className="rounded-xl p-5 overflow-x-auto" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <h3 className="text-sm font-semibold mb-1 tracking-wide uppercase" style={{ color: C.accent }}>
        Differentially Expressed Genes
      </h3>
      <p className="text-xs mb-3" style={{ color: C.muted }}>
        Top 20 DEGs ranked by significance. Click column headers to sort.
      </p>
      <table className="w-full text-xs" style={{ color: C.text }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${C.border}` }}>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('rank')}>Rank{arrow('rank')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('gene')}>Gene{arrow('gene')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('log2FC')}>log2FC{arrow('log2FC')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('pValue')}>p-value{arrow('pValue')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('adjPValue')}>adj. p-value{arrow('adjPValue')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('baselineExpr')}>Baseline{arrow('baselineExpr')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('tumorExpr')}>Tumor{arrow('tumorExpr')}</th>
            <th className={thClass} style={{ color: C.muted }} onClick={() => toggle('pathway')}>Pathway{arrow('pathway')}</th>
            <th className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap" style={{ color: C.muted }}>Direction</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((g, idx) => (
            <tr
              key={g.gene}
              className="transition-colors"
              style={{
                borderBottom: `1px solid ${C.border}`,
                backgroundColor: idx % 2 === 0 ? 'transparent' : `${C.bg}66`,
              }}
            >
              <td className="px-3 py-2 font-mono text-center" style={{ color: C.muted }}>{g.rank}</td>
              <td className="px-3 py-2 font-mono font-bold" style={{ color: C.text }}>{g.gene}</td>
              <td className="px-3 py-2 font-mono font-semibold" style={{ color: g.log2FC > 0 ? C.green : C.blue }}>
                {g.log2FC > 0 ? '+' : ''}{fmt(g.log2FC, 1)}
              </td>
              <td className="px-3 py-2 font-mono" style={{ color: C.textSecondary }}>{fmtPval(g.pValue)}</td>
              <td className="px-3 py-2 font-mono" style={{ color: C.accent }}>{fmtPval(g.adjPValue)}</td>
              <td className="px-3 py-2 font-mono" style={{ color: C.textSecondary }}>{g.baselineExpr}</td>
              <td className="px-3 py-2 font-mono font-semibold" style={{ color: C.text }}>{g.tumorExpr}</td>
              <td className="px-3 py-2 text-[10px]" style={{ color: C.muted }}>{g.pathway}</td>
              <td className="px-3 py-2">
                {g.log2FC > 0 ? (
                  <span className="text-[10px] px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1" style={{ color: C.green, backgroundColor: `${C.green}18` }}>
                    <ChevronUp size={10} /> Up
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1" style={{ color: C.blue, backgroundColor: `${C.blue}18` }}>
                    <ChevronDown size={10} /> Down
                  </span>
                )}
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
  const [selectedCase, setSelectedCase] = useState('LUNGEX-0001');

  const upregulated = TOP_20_DEGS.filter(g => g.log2FC > 0).length;
  const downregulated = TOP_20_DEGS.filter(g => g.log2FC < 0).length;

  return (
    <div className="min-h-screen p-4 md:p-6 space-y-5" style={{ backgroundColor: C.bg, color: C.text }}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-8 rounded-full" style={{ backgroundColor: C.accent }} />
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                Transcriptomic Dashboard
              </h1>
              <p className="text-xs mt-0.5" style={{ color: C.muted }}>
                MACE-Seq Differential Gene Expression Analysis
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[10px] px-3 py-1.5 rounded-full font-semibold"
            style={{ backgroundColor: `${C.green}18`, color: C.green }}
          >
            {upregulated} Upregulated
          </span>
          <span
            className="text-[10px] px-3 py-1.5 rounded-full font-semibold"
            style={{ backgroundColor: `${C.blue}18`, color: C.blue }}
          >
            {downregulated} Downregulated
          </span>
          <span
            className="text-[10px] px-3 py-1.5 rounded-full font-semibold"
            style={{ backgroundColor: `${C.accent}18`, color: C.accent }}
          >
            {TOP_20_DEGS.length} DEGs Total
          </span>
        </div>
      </div>

      {/* Patient Selector */}
      <PatientSelector selectedId={selectedCase} onSelect={setSelectedCase} />

      {/* QC Metrics */}
      <QCMetricsBar />

      {/* Volcano + Heatmap */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3">
          <VolcanoPlot />
        </div>
        <div className="xl:col-span-2">
          <ExpressionHeatmap />
        </div>
      </div>

      {/* Pathway Activation + Molecular Subtype */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <PathwayActivationPanel />
        </div>
        <div className="xl:col-span-1">
          <MolecularSubtypePanel />
        </div>
      </div>

      {/* DEG Table */}
      <DEGTable />

      {/* Platform info */}
      <div className="text-center pt-2 pb-4">
        <p className="text-[10px]" style={{ color: C.muted }}>
          LUNGEX Genomics Platform &mdash; MACE-Seq Analysis Pipeline v2.1 &mdash; Reference: GRCh38.p13 (GENCODE v34)
        </p>
      </div>
    </div>
  );
};

export default TranscriptomicDashboard;
