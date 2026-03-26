// ============================================================
// M3 - AI Multimodal Prediction with Explainability (XAI)
// LUNGEX TRL4 Demo
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { mockPatients, MUTATION_COLORS, type Patient, type MutationPrediction } from '../../data/mockData';

// ── Explainability texts per gene ──────────────────────────────
const EXPLAINABILITY_TEXTS: Record<string, string> = {
  EGFR: 'EGFR mutation detected with high probability. The model identified irregular glandular patterns in the upper-right quadrant consistent with EGFR-mutant adenocarcinoma morphology. Key features: cribriform architecture, micropapillary components, and TRU-type morphology. Attention was concentrated on areas exhibiting lepidic growth patterns with hobnail cell features.',
  KRAS: 'KRAS mutation analysis shows characteristic invasive mucinous adenocarcinoma patterns. The GradCAM++ heatmap highlights goblet-cell-rich regions and extracellular mucin pools in the lower-left quadrant. The model focused on tall columnar cells with basal nuclei and abundant intracytoplasmic mucin, features strongly associated with KRAS G12C/G12V variants.',
  ALK: 'ALK rearrangement prediction is based on solid signet-ring cell morphology and cribriform patterns detected in central tissue regions. The model identified mucin-producing cells arranged in acinar structures with intracellular mucin, consistent with ALK-rearranged adenocarcinoma. Attention hotspots overlap with areas of extracellular mucin accumulation.',
  ROS1: 'ROS1 fusion analysis reveals solid and papillary growth patterns in the upper-left quadrant. The model detected psammoma bodies and entrapped pneumocytes at the tumor periphery, features associated with ROS1-rearranged non-small cell lung cancer. The architecture shows similarities to ALK-positive tumors but with distinct nuclear features.',
  RET: 'RET fusion prediction highlights papillary architecture with fibrovascular cores in the center-right region. The GradCAM++ overlay shows attention on areas with solid nests and trabecular growth patterns. The model identified nuclear features reminiscent of papillary thyroid carcinoma morphology, a known hallmark of RET-rearranged lung adenocarcinoma.',
  NTRK: 'NTRK fusion analysis focuses on nested and trabecular growth patterns in the lower-right tissue quadrant. The model detected mesenchymal-like spindle cell areas adjacent to conventional adenocarcinoma components. Secretory carcinoma-like features with eosinophilic secretions were identified as discriminative for NTRK rearrangement.',
  MET: 'MET exon 14 skipping mutation prediction highlights sarcomatoid and pleomorphic morphological features distributed across multiple tissue regions. The model identified areas of high-grade transformation with rhabdoid features and geographic necrosis. The heatmap shows diffuse attention consistent with the heterogeneous presentation of MET-altered tumors.',
};

// ── Heatmap hotspot definitions per gene ───────────────────────
interface HotSpot {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  intensity: number;
}

const GENE_HOTSPOTS: Record<string, HotSpot[]> = {
  EGFR: [
    { cx: 0.72, cy: 0.25, rx: 0.18, ry: 0.20, intensity: 1.0 },
    { cx: 0.65, cy: 0.35, rx: 0.12, ry: 0.14, intensity: 0.7 },
    { cx: 0.80, cy: 0.18, rx: 0.08, ry: 0.10, intensity: 0.5 },
  ],
  KRAS: [
    { cx: 0.28, cy: 0.70, rx: 0.20, ry: 0.18, intensity: 1.0 },
    { cx: 0.35, cy: 0.60, rx: 0.14, ry: 0.12, intensity: 0.8 },
    { cx: 0.20, cy: 0.80, rx: 0.10, ry: 0.08, intensity: 0.6 },
  ],
  ALK: [
    { cx: 0.50, cy: 0.50, rx: 0.22, ry: 0.22, intensity: 1.0 },
    { cx: 0.45, cy: 0.40, rx: 0.10, ry: 0.12, intensity: 0.6 },
    { cx: 0.55, cy: 0.60, rx: 0.12, ry: 0.10, intensity: 0.7 },
  ],
  ROS1: [
    { cx: 0.25, cy: 0.25, rx: 0.18, ry: 0.16, intensity: 1.0 },
    { cx: 0.30, cy: 0.35, rx: 0.10, ry: 0.12, intensity: 0.65 },
    { cx: 0.18, cy: 0.20, rx: 0.08, ry: 0.10, intensity: 0.5 },
  ],
  RET: [
    { cx: 0.68, cy: 0.50, rx: 0.16, ry: 0.18, intensity: 1.0 },
    { cx: 0.75, cy: 0.45, rx: 0.10, ry: 0.12, intensity: 0.7 },
    { cx: 0.60, cy: 0.55, rx: 0.12, ry: 0.10, intensity: 0.55 },
  ],
  NTRK: [
    { cx: 0.72, cy: 0.75, rx: 0.18, ry: 0.16, intensity: 1.0 },
    { cx: 0.65, cy: 0.68, rx: 0.12, ry: 0.10, intensity: 0.75 },
    { cx: 0.78, cy: 0.82, rx: 0.08, ry: 0.10, intensity: 0.5 },
  ],
  MET: [
    { cx: 0.40, cy: 0.35, rx: 0.15, ry: 0.14, intensity: 0.8 },
    { cx: 0.60, cy: 0.65, rx: 0.16, ry: 0.15, intensity: 0.9 },
    { cx: 0.30, cy: 0.70, rx: 0.12, ry: 0.12, intensity: 0.7 },
    { cx: 0.70, cy: 0.30, rx: 0.10, ry: 0.12, intensity: 0.6 },
  ],
};

// ── Calibration data for Bayesian reliability plot ─────────────
const CALIBRATION_DATA = [
  { bin: '0-20%', predicted: 0.10, actual: 0.08 },
  { bin: '20-40%', predicted: 0.30, actual: 0.25 },
  { bin: '40-60%', predicted: 0.50, actual: 0.42 },
  { bin: '60-80%', predicted: 0.70, actual: 0.62 },
  { bin: '80-100%', predicted: 0.90, actual: 0.85 },
];

// ── Heatmap color interpolation ────────────────────────────────
function heatColor(value: number): [number, number, number] {
  // blue -> cyan -> green -> yellow -> red
  const stops: [number, number, number, number][] = [
    [0.0, 0, 0, 180],
    [0.25, 0, 180, 180],
    [0.5, 0, 200, 0],
    [0.75, 255, 255, 0],
    [1.0, 255, 0, 0],
  ];
  const v = Math.max(0, Math.min(1, value));
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, r0, g0, b0] = stops[i];
    const [t1, r1, g1, b1] = stops[i + 1];
    if (v >= t0 && v <= t1) {
      const t = (v - t0) / (t1 - t0);
      return [
        Math.round(r0 + (r1 - r0) * t),
        Math.round(g0 + (g1 - g0) * t),
        Math.round(b0 + (b1 - b0) * t),
      ];
    }
  }
  return [255, 0, 0];
}

// ── Component ──────────────────────────────────────────────────
const M3_AIPrediction: React.FC = () => {
  const [selectedPatientIdx, setSelectedPatientIdx] = useState(0);
  const [selectedGene, setSelectedGene] = useState<string>('EGFR');
  const [hitlStatus, setHitlStatus] = useState<string>('Awaiting Expert Review');
  const [pathologistNotes, setPathologistNotes] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const patient: Patient = mockPatients[selectedPatientIdx];
  const mutations = patient.mutations;

  // ── Canvas drawing ──────────────────────────────────────────
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Clear
    ctx.fillStyle = '#1a1028';
    ctx.fillRect(0, 0, W, H);

    // ── Synthetic H&E tissue background ──
    // Background stroma
    ctx.fillStyle = '#d4a0b8';
    ctx.fillRect(0, 0, W, H);

    // Seed a deterministic random based on patient index
    const seed = selectedPatientIdx * 1000 + 42;
    const rng = (i: number) => {
      const x = Math.sin(seed + i * 9301 + 49297) * 49297;
      return x - Math.floor(x);
    };

    // Draw fibrous stroma lines
    ctx.strokeStyle = 'rgba(180, 120, 150, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const x0 = rng(i * 4) * W;
      const y0 = rng(i * 4 + 1) * H;
      const x1 = x0 + (rng(i * 4 + 2) - 0.5) * 80;
      const y1 = y0 + (rng(i * 4 + 3) - 0.5) * 80;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Draw cell nuclei clusters (simulating glandular structures)
    for (let i = 0; i < 200; i++) {
      const cx = rng(i * 3 + 500) * W;
      const cy = rng(i * 3 + 501) * H;
      const r = 2 + rng(i * 3 + 502) * 5;
      const hue = 280 + rng(i + 700) * 40; // purple-pink range
      const lightness = 25 + rng(i + 800) * 25;
      ctx.fillStyle = `hsl(${hue}, 60%, ${lightness}%)`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * (0.7 + rng(i + 900) * 0.6), rng(i + 1000) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw glandular lumens (lighter circles)
    for (let i = 0; i < 25; i++) {
      const cx = rng(i * 2 + 300) * W;
      const cy = rng(i * 2 + 301) * H;
      const r = 8 + rng(i + 400) * 18;
      ctx.fillStyle = `rgba(240, 200, 220, ${0.4 + rng(i + 450) * 0.4})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      // Ring of nuclei around lumen
      const count = Math.floor(6 + rng(i + 460) * 10);
      for (let j = 0; j < count; j++) {
        const angle = (j / count) * Math.PI * 2;
        const nx = cx + Math.cos(angle) * (r + 3);
        const ny = cy + Math.sin(angle) * (r + 3);
        ctx.fillStyle = `hsl(${280 + rng(i * count + j) * 30}, 70%, ${20 + rng(i * count + j + 1) * 20}%)`;
        ctx.beginPath();
        ctx.arc(nx, ny, 2 + rng(i * count + j + 2) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ── GradCAM++ heatmap overlay ──
    const hotspots = GENE_HOTSPOTS[selectedGene] || GENE_HOTSPOTS['EGFR'];
    const mutation = mutations.find((m) => m.gene === selectedGene);
    const prob = mutation?.probability ?? 0.5;

    // Create heatmap in offscreen canvas for blending
    const heatCanvas = document.createElement('canvas');
    heatCanvas.width = W;
    heatCanvas.height = H;
    const hCtx = heatCanvas.getContext('2d')!;

    // Compute heat value at each pixel from hotspots
    const imageData = hCtx.createImageData(W, H);
    const data = imageData.data;
    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        let heat = 0;
        for (const hs of hotspots) {
          const dx = (px / W - hs.cx) / hs.rx;
          const dy = (py / H - hs.cy) / hs.ry;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 4) {
            heat += hs.intensity * Math.exp(-dist2 * 1.2) * prob;
          }
        }
        heat = Math.min(1, heat);
        if (heat > 0.05) {
          const [r, g, b] = heatColor(heat);
          const idx = (py * W + px) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = Math.floor(heat * 160); // semi-transparent
        }
      }
    }
    hCtx.putImageData(imageData, 0, 0);

    // Gaussian blur approximation via multiple draws
    ctx.globalAlpha = 0.85;
    ctx.drawImage(heatCanvas, 0, 0);
    ctx.globalAlpha = 1.0;

    // ── Border ──
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, W, H);

    // ── Label ──
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(8, 8, 200, 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`GradCAM++ : ${selectedGene}`, 16, 27);
  }, [selectedPatientIdx, selectedGene, mutations]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  // Reset HITL state when switching patients
  useEffect(() => {
    setHitlStatus('Awaiting Expert Review');
    setPathologistNotes('');
  }, [selectedPatientIdx]);

  // ── Radar data ──────────────────────────────────────────────
  const radarData = mutations.map((m) => ({
    gene: m.gene,
    confidence: Math.round(m.confidence * 100),
  }));

  // ── Status badge ────────────────────────────────────────────
  const statusBadge = (status: MutationPrediction['status']) => {
    const base = 'px-2 py-0.5 rounded-full text-xs font-semibold';
    switch (status) {
      case 'Detected':
        return <span className={`${base} bg-emerald-500/20 text-emerald-400 border border-emerald-500/40`}>Detected</span>;
      case 'Not Detected':
        return <span className={`${base} bg-slate-500/20 text-slate-400 border border-slate-500/40`}>Not Detected</span>;
      case 'Uncertain':
        return <span className={`${base} bg-amber-500/20 text-amber-400 border border-amber-500/40`}>Uncertain</span>;
    }
  };

  // ── Color scale legend component ────────────────────────────
  const ColorScaleLegend = () => (
    <div className="flex items-center gap-2 mt-2">
      <span className="text-xs text-slate-400">Low</span>
      <div className="flex h-3 flex-1 rounded overflow-hidden">
        {Array.from({ length: 40 }, (_, i) => {
          const [r, g, b] = heatColor(i / 39);
          return (
            <div
              key={i}
              className="flex-1"
              style={{ backgroundColor: `rgb(${r},${g},${b})` }}
            />
          );
        })}
      </div>
      <span className="text-xs text-slate-400">High</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 space-y-4">
      {/* ── Patient Selector ── */}
      <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-400">Patient:</label>
          <select
            className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={selectedPatientIdx}
            onChange={(e) => {
              setSelectedPatientIdx(Number(e.target.value));
              setSelectedGene('EGFR');
            }}
          >
            {mockPatients.map((p, i) => (
              <option key={p.id} value={i}>
                {p.id}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="text-slate-400">
            ID: <span className="text-indigo-400 font-mono">{patient.id}</span>
          </span>
          <span className="text-slate-400">
            Age: <span className="text-slate-100">{patient.age}</span>
          </span>
          <span className="text-slate-400">
            Sex: <span className="text-slate-100">{patient.sex}</span>
          </span>
          <span className="text-slate-400">
            Histology: <span className="text-cyan-400">{patient.histology}</span>
          </span>
          <span className="text-slate-400">
            Stage: <span className="text-amber-400 font-semibold">{patient.stage}</span>
          </span>
        </div>
      </div>

      {/* ── Main 3-column layout ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* ── Left: Mutation Predictions ── */}
        <div className="col-span-3 space-y-2">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Mutation Predictions
          </h3>
          {mutations.map((m) => (
            <button
              key={m.gene}
              onClick={() => setSelectedGene(m.gene)}
              className={`w-full text-left rounded-lg p-3 border transition-all duration-200 ${
                selectedGene === m.gene
                  ? 'bg-slate-800 border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                  : 'bg-slate-900/60 border-slate-700/40 hover:bg-slate-800/60 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: MUTATION_COLORS[m.gene] || '#888' }}
                  />
                  <span className="font-semibold text-sm">{m.gene}</span>
                </div>
                {statusBadge(m.status)}
              </div>
              {/* Probability bar */}
              <div className="mb-1">
                <div className="flex justify-between text-xs text-slate-400 mb-0.5">
                  <span>Probability</span>
                  <span>{(m.probability * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${m.probability * 100}%`,
                      backgroundColor: MUTATION_COLORS[m.gene] || '#888',
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Confidence</span>
                <span className="text-slate-300">{(m.confidence * 100).toFixed(0)}%</span>
              </div>
            </button>
          ))}
        </div>

        {/* ── Center: GradCAM++ Visualization ── */}
        <div className="col-span-6">
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              GradCAM++ Explainability — {selectedGene}
            </h3>
            <canvas
              ref={canvasRef}
              width={560}
              height={420}
              className="w-full rounded-lg"
              style={{ imageRendering: 'auto' }}
            />
            <ColorScaleLegend />
            <p className="text-xs text-slate-500 mt-2">
              Simulated WSI with GradCAM++ attention overlay. Hotspots indicate regions most influential to the {selectedGene} prediction.
            </p>
          </div>
        </div>

        {/* ── Right: Confidence Radar + HITL ── */}
        <div className="col-span-3 space-y-4">
          {/* Radar Chart */}
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Confidence Diagram
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="gene" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar
                  name="Confidence"
                  dataKey="confidence"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* HITL Panel */}
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Human-in-the-Loop
            </h3>
            <div className="flex items-center gap-2 mb-3">
              <div
                className={`w-2 h-2 rounded-full ${
                  hitlStatus === 'Confirmed'
                    ? 'bg-emerald-400'
                    : hitlStatus === 'Rejected'
                    ? 'bg-red-400'
                    : hitlStatus === 'Flagged for Review'
                    ? 'bg-amber-400'
                    : 'bg-slate-400 animate-pulse'
                }`}
              />
              <span className="text-xs text-slate-300">{hitlStatus}</span>
            </div>
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => setHitlStatus('Confirmed')}
                className="flex-1 px-3 py-2 bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-600/30 transition-colors"
              >
                &#10003; Confirm
              </button>
              <button
                onClick={() => setHitlStatus('Rejected')}
                className="flex-1 px-3 py-2 bg-red-600/20 border border-red-500/40 text-red-400 rounded-lg text-sm font-medium hover:bg-red-600/30 transition-colors"
              >
                &#10007; Reject
              </button>
              <button
                onClick={() => setHitlStatus('Flagged for Review')}
                className="flex-1 px-3 py-2 bg-amber-600/20 border border-amber-500/40 text-amber-400 rounded-lg text-sm font-medium hover:bg-amber-600/30 transition-colors"
              >
                ? Flag
              </button>
            </div>
            <textarea
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={3}
              placeholder="Pathologist notes..."
              value={pathologistNotes}
              onChange={(e) => setPathologistNotes(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── Bottom section: Explainability + Calibration ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* Explainability Text */}
        <div className="col-span-7">
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Explainability — {selectedGene}
            </h3>
            <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/40">
              <div className="flex items-start gap-3">
                <div
                  className="w-1 h-full min-h-[60px] rounded-full flex-shrink-0"
                  style={{ backgroundColor: MUTATION_COLORS[selectedGene] || '#888' }}
                />
                <div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {EXPLAINABILITY_TEXTS[selectedGene] || 'Select a mutation to view model explainability analysis.'}
                  </p>
                  {(() => {
                    const m = mutations.find((m) => m.gene === selectedGene);
                    if (!m) return null;
                    return (
                      <div className="flex gap-4 mt-3 text-xs text-slate-400">
                        <span>
                          Probability:{' '}
                          <span className="text-slate-200 font-mono">{(m.probability * 100).toFixed(1)}%</span>
                        </span>
                        <span>
                          Confidence:{' '}
                          <span className="text-slate-200 font-mono">{(m.confidence * 100).toFixed(1)}%</span>
                        </span>
                        <span>
                          Status: {statusBadge(m.status)}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bayesian Reliability Plot */}
        <div className="col-span-5">
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Bayesian Reliability (Calibration)
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={CALIBRATION_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="bin" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value: unknown, name: unknown) => [`${(Number(value) * 100).toFixed(1)}%`, String(name)]}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <ReferenceLine
                  segment={[
                    { x: '0-20%', y: 0.1 },
                    { x: '80-100%', y: 0.9 },
                  ]}
                  stroke="#6366f1"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{ value: 'Perfect', fill: '#6366f1', fontSize: 10 }}
                />
                <Bar dataKey="predicted" name="Predicted" radius={[4, 4, 0, 0]}>
                  {CALIBRATION_DATA.map((_, i) => (
                    <Cell key={i} fill="#6366f1" fillOpacity={0.7} />
                  ))}
                </Bar>
                <Bar dataKey="actual" name="Actual" radius={[4, 4, 0, 0]}>
                  {CALIBRATION_DATA.map((_, i) => (
                    <Cell key={i} fill="#22d3ee" fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-500 mt-1">
              Slight overconfidence pattern: predicted probabilities exceed observed frequencies in mid-range bins.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default M3_AIPrediction;
