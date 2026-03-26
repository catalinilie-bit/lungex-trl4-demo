import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  EyeOff,
  FileImage,
  Cpu,
  CheckCircle2,
  Loader2,
  Info,
  Layers,
} from 'lucide-react';

// ── Types ───────────────────────────────────────────────────────
interface ROI {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

type PipelineStep = 'upload' | 'preprocessing' | 'segmentation' | 'features' | 'complete';

const PIPELINE_STEPS: { key: PipelineStep; label: string }[] = [
  { key: 'upload', label: 'Upload' },
  { key: 'preprocessing', label: 'Preprocessing' },
  { key: 'segmentation', label: 'Segmentation' },
  { key: 'features', label: 'Feature Extraction' },
  { key: 'complete', label: 'Complete' },
];

const INITIAL_ROIS: ROI[] = [
  { id: 'ROI-1', label: 'Adenocarcinoma', color: '#E74C3C', x: 80, y: 60, w: 220, h: 180, visible: true },
  { id: 'ROI-2', label: 'Stroma', color: '#3498DB', x: 380, y: 180, w: 180, h: 150, visible: true },
  { id: 'ROI-3', label: 'Necrosis', color: '#F1C40F', x: 200, y: 310, w: 160, h: 120, visible: true },
];

// ── Canvas drawing helpers ─────────────────────────────────────
function drawHistopathology(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Background - H&E pink
  ctx.fillStyle = '#F0C8D0';
  ctx.fillRect(0, 0, w, h);

  const rng = (min: number, max: number) => min + Math.random() * (max - min);

  // Tissue background variations
  for (let i = 0; i < 600; i++) {
    const x = rng(0, w);
    const y = rng(0, h);
    const r = rng(3, 18);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const pinks = ['#F2D0D8', '#E8B8C4', '#F5D8E0', '#ECC0CC', '#F0D0D4'];
    ctx.fillStyle = pinks[Math.floor(Math.random() * pinks.length)];
    ctx.fill();
  }

  // Glandular structures (lumens)
  const glands = [
    { cx: 160, cy: 130, rx: 55, ry: 40 },
    { cx: 120, cy: 210, rx: 35, ry: 30 },
    { cx: 260, cy: 100, rx: 40, ry: 45 },
    { cx: 420, cy: 250, rx: 50, ry: 35 },
    { cx: 350, cy: 340, rx: 30, ry: 30 },
    { cx: 500, cy: 120, rx: 45, ry: 38 },
    { cx: 150, cy: 380, rx: 38, ry: 42 },
    { cx: 480, cy: 380, rx: 42, ry: 35 },
  ];

  for (const g of glands) {
    // Lumen (lighter center)
    ctx.beginPath();
    ctx.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F8E8EC';
    ctx.fill();

    // Epithelial cells around the gland
    const n = Math.floor((g.rx + g.ry) * 0.8);
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      const dist = 1.0 + rng(-0.15, 0.15);
      const cx = g.cx + Math.cos(angle) * g.rx * dist;
      const cy = g.cy + Math.sin(angle) * g.ry * dist;

      // Cytoplasm
      ctx.beginPath();
      ctx.arc(cx, cy, rng(5, 8), 0, Math.PI * 2);
      ctx.fillStyle = rng(0, 1) > 0.3 ? '#E8A0B0' : '#D890A0';
      ctx.fill();

      // Nucleus
      ctx.beginPath();
      ctx.arc(cx + rng(-2, 2), cy + rng(-2, 2), rng(2, 4), 0, Math.PI * 2);
      ctx.fillStyle = rng(0, 1) > 0.5 ? '#6B2D5B' : '#7B3D6B';
      ctx.fill();
    }
  }

  // Scattered stromal cells
  for (let i = 0; i < 300; i++) {
    const x = rng(0, w);
    const y = rng(0, h);
    // Cytoplasm
    ctx.beginPath();
    ctx.arc(x, y, rng(3, 6), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.5 ? '#E0A8B8' : '#D8A0B0';
    ctx.fill();
    // Nucleus
    ctx.beginPath();
    ctx.arc(x + rng(-1, 1), y + rng(-1, 1), rng(1.5, 3), 0, Math.PI * 2);
    const purples = ['#5B1D4B', '#6B2D5B', '#7B3D6B', '#4B0D3B'];
    ctx.fillStyle = purples[Math.floor(Math.random() * purples.length)];
    ctx.fill();
  }

  // Dense atypical cell clusters (adenocarcinoma region)
  for (let i = 0; i < 120; i++) {
    const x = rng(80, 300);
    const y = rng(60, 240);
    ctx.beginPath();
    ctx.arc(x, y, rng(2, 5), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.4 ? '#501040' : '#602050';
    ctx.fill();
  }

  // Necrotic region (lighter, less structured)
  ctx.fillStyle = 'rgba(240, 220, 180, 0.35)';
  ctx.fillRect(200, 310, 160, 120);
  for (let i = 0; i < 40; i++) {
    const x = rng(200, 360);
    const y = rng(310, 430);
    ctx.beginPath();
    ctx.arc(x, y, rng(2, 5), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.5 ? '#C8A898' : '#D0B0A0';
    ctx.fill();
  }

  // Stromal fibers (wavy lines)
  ctx.strokeStyle = '#D098A8';
  ctx.lineWidth = 1;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    const sx = rng(340, 580);
    const sy = rng(160, 340);
    ctx.moveTo(sx, sy);
    for (let j = 1; j <= 5; j++) {
      ctx.lineTo(sx + j * 12, sy + Math.sin(j * 1.5) * 8);
    }
    ctx.stroke();
  }
}

function drawROIs(ctx: CanvasRenderingContext2D, rois: ROI[]) {
  for (const roi of rois) {
    if (!roi.visible) continue;
    ctx.strokeStyle = roi.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.strokeRect(roi.x, roi.y, roi.w, roi.h);
    ctx.setLineDash([]);

    // Label background
    const textW = ctx.measureText(roi.label).width + 12;
    ctx.fillStyle = roi.color;
    ctx.fillRect(roi.x, roi.y - 20, textW, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillText(roi.label, roi.x + 6, roi.y - 6);

    // ROI id badge
    ctx.font = '10px Inter, sans-serif';
    ctx.fillStyle = roi.color;
    ctx.fillText(roi.id, roi.x + 4, roi.y + roi.h + 14);
  }
}

// ── Component ──────────────────────────────────────────────────
export default function WSIViewer() {
  const [viewState, setViewState] = useState<'upload' | 'processing' | 'viewer'>('upload');
  const [pipelineStep, setPipelineStep] = useState<PipelineStep>('upload');
  const [zoom, setZoom] = useState(1);
  const [rois, setRois] = useState<ROI[]>(INITIAL_ROIS);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the canvas when viewer is shown or ROIs change
  useEffect(() => {
    if (viewState !== 'viewer') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 620;
    canvas.height = 480;
    drawHistopathology(ctx, 620, 480);
    drawROIs(ctx, rois);
  }, [viewState, rois]);

  // Pipeline processing animation
  useEffect(() => {
    if (viewState !== 'processing') return;
    const steps: PipelineStep[] = ['upload', 'preprocessing', 'segmentation', 'features', 'complete'];
    let i = 0;
    const iv = setInterval(() => {
      i++;
      if (i < steps.length) {
        setPipelineStep(steps[i]);
      } else {
        clearInterval(iv);
        setViewState('viewer');
      }
    }, 900);
    return () => clearInterval(iv);
  }, [viewState]);

  const handleUpload = () => {
    setViewState('processing');
    setPipelineStep('upload');
  };

  const toggleROI = (id: string) => {
    setRois((prev) => prev.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)));
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 4));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (viewState !== 'viewer') return;
      setIsPanning(true);
      panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    },
    [pan, viewState],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanning) return;
      setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
    },
    [isPanning],
  );

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  // ── Pipeline step index ──
  const stepIdx = PIPELINE_STEPS.findIndex((s) => s.key === pipelineStep);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* ── Upload / Processing / Viewer ── */}
      {viewState === 'upload' && (
        <button
          type="button"
          onClick={handleUpload}
          className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-14 transition-colors hover:border-[var(--lungex-accent)] cursor-pointer"
          style={{
            borderColor: 'var(--lungex-surface-light)',
            backgroundColor: 'rgba(26,35,50,0.6)',
          }}
        >
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--lungex-surface-light)' }}
          >
            <Upload className="h-7 w-7" style={{ color: 'var(--lungex-accent)' }} />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold" style={{ color: 'var(--lungex-text)' }}>
              Upload WSI Image (H&amp;E)
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--lungex-text-muted)' }}>
              Accepta .svs, .ndpi, .tiff &middot; Click pentru a simula upload
            </p>
          </div>
        </button>
      )}

      {viewState === 'processing' && (
        <div
          className="flex flex-col items-center justify-center gap-6 rounded-xl p-16"
          style={{ backgroundColor: 'var(--lungex-surface)' }}
        >
          <Loader2 className="h-12 w-12 animate-spin" style={{ color: 'var(--lungex-accent)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--lungex-text)' }}>
            Se proceseaza imaginea WSI...
          </p>
        </div>
      )}

      {viewState === 'viewer' && (
        <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
          {/* ── Main viewer ── */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            {/* Toolbar */}
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-2"
              style={{ backgroundColor: 'var(--lungex-surface)' }}
            >
              <FileImage className="h-4 w-4" style={{ color: 'var(--lungex-accent)' }} />
              <span className="text-xs font-medium truncate" style={{ color: 'var(--lungex-text)' }}>
                LUNGEX-2026-0001_H&amp;E.svs
              </span>
              <div className="flex-1" />
              <div className="flex items-center gap-1">
                <button
                  onClick={handleZoomOut}
                  className="rounded p-1.5 transition-colors hover:bg-white/10"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
                <span
                  className="min-w-[48px] text-center text-xs font-mono"
                  style={{ color: 'var(--lungex-text)' }}
                >
                  {(zoom * 100).toFixed(0)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="rounded p-1.5 transition-colors hover:bg-white/10"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
                <button
                  onClick={handleZoomReset}
                  className="rounded p-1.5 transition-colors hover:bg-white/10"
                  title="Reset View"
                >
                  <RotateCcw className="h-4 w-4" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
              </div>
            </div>

            {/* Canvas viewport */}
            <div
              className="relative flex-1 overflow-hidden rounded-lg cursor-grab active:cursor-grabbing"
              style={{
                backgroundColor: '#0D1117',
                border: '1px solid var(--lungex-surface-light)',
                minHeight: 380,
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <canvas
                ref={canvasRef}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: isPanning ? 'none' : 'transform 0.2s ease',
                  display: 'block',
                  margin: 'auto',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              />
              {/* Magnification badge */}
              <div
                className="absolute bottom-3 left-3 rounded-md px-2 py-1 text-[10px] font-mono"
                style={{ backgroundColor: 'rgba(0,0,0,0.65)', color: 'var(--lungex-text)' }}
              >
                {zoom <= 1 ? '10x' : zoom <= 2 ? '20x' : '40x'} | Zoom {(zoom * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          {/* ── Metadata sidebar ── */}
          <div
            className="w-full lg:w-72 flex flex-col gap-3 rounded-xl p-4 overflow-y-auto"
            style={{ backgroundColor: 'var(--lungex-surface)', maxHeight: 'calc(100vh - 260px)' }}
          >
            {/* File metadata */}
            <div className="flex items-center gap-2 mb-1">
              <Info className="h-4 w-4" style={{ color: 'var(--lungex-accent)' }} />
              <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                Metadata
              </span>
            </div>
            <MetaRow label="File" value="LUNGEX-2026-0001_H&E.svs" />
            <MetaRow label="Dimensiuni" value="50,000 x 42,000 px" />
            <MetaRow label="Magnificatie" value="40x" />
            <MetaRow label="Scanner" value="Hamamatsu NanoZoomer S360" />
            <MetaRow label="Protocol colorare" value="H&E standard" />
            <MetaRow label="Data scanare" value="2026-03-15" />
            <MetaRow label="Zoom curent" value={`${(zoom * 100).toFixed(0)}%`} />

            {/* Divider */}
            <div className="my-1 h-px" style={{ backgroundColor: 'var(--lungex-surface-light)' }} />

            {/* ROI list */}
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-4 w-4" style={{ color: 'var(--lungex-accent)' }} />
              <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                Regiuni de Interes (ROI)
              </span>
            </div>
            {rois.map((roi) => (
              <button
                key={roi.id}
                onClick={() => toggleROI(roi.id)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/5 w-full"
              >
                <span
                  className="h-3 w-3 flex-shrink-0 rounded-sm"
                  style={{ backgroundColor: roi.color, opacity: roi.visible ? 1 : 0.3 }}
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium truncate" style={{ color: 'var(--lungex-text)' }}>
                    {roi.id}: {roi.label}
                  </span>
                </div>
                <div className="ml-auto">
                  {roi.visible ? (
                    <Eye className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)', opacity: 0.4 }} />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Pipeline Status Bar ── */}
      <div
        className="flex items-center gap-1 rounded-lg px-4 py-3"
        style={{ backgroundColor: 'var(--lungex-surface)' }}
      >
        {PIPELINE_STEPS.map((step, i) => {
          const done = i < stepIdx || (viewState === 'viewer' && i <= stepIdx);
          const active = viewState === 'processing' && i === stepIdx;
          return (
            <div key={step.key} className="flex items-center gap-1 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--lungex-success)' }} />
                ) : active ? (
                  <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin" style={{ color: 'var(--lungex-accent)' }} />
                ) : (
                  <Cpu
                    className="h-4 w-4 flex-shrink-0"
                    style={{ color: 'var(--lungex-text-muted)', opacity: 0.4 }}
                  />
                )}
                <span
                  className="text-[11px] font-medium truncate"
                  style={{
                    color: done
                      ? 'var(--lungex-success)'
                      : active
                        ? 'var(--lungex-accent)'
                        : 'var(--lungex-text-muted)',
                    opacity: done || active ? 1 : 0.5,
                  }}
                >
                  {step.label}
                </span>
              </div>
              {i < PIPELINE_STEPS.length - 1 && (
                <div
                  className="flex-1 h-px mx-1"
                  style={{
                    backgroundColor: done ? 'var(--lungex-success)' : 'var(--lungex-surface-light)',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Small helper ───────────────────────────────────────────────
function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--lungex-text-muted)' }}>
        {label}
      </span>
      <span className="text-xs font-medium" style={{ color: 'var(--lungex-text)' }}>
        {value}
      </span>
    </div>
  );
}
