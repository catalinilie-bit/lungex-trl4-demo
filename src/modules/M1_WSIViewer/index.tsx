import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Eye,
  EyeOff,
  FileImage,
  Cpu,
  CheckCircle2,
  Loader2,
  Info,
  Layers,
  User,
  ChevronDown,
  ArrowRight,
  Microscope,
  Activity,
  Tag,
  Database,
  Grid3X3,
  Scan,
  Brain,
  Clock,
  Hash,
} from 'lucide-react';

// ── Types ───────────────────────────────────────────────────────
interface ROI {
  id: string;
  label: string;
  displayLabel: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
  areaPct: number;
}

interface PatientCase {
  caseId: string;
  age: number;
  sex: string;
  smokingStatus: string;
  clinicalStage: string;
  specimenType: string;
  collectionCenter: string;
  collectionDate: string;
  histologyType: string;
  differentiationGrade: string;
}

interface DicomMeta {
  patientId: string;
  studyDate: string;
  modality: string;
  modalityDesc: string;
  scanner: string;
  manufacturer: string;
  magnification: string;
  resolution: string;
  staining: string;
  dimensions: string;
  totalPixels: string;
  pixelDepth: string;
  compression: string;
  fileSize: string;
  studyInstanceUid: string;
  seriesInstanceUid: string;
  sopInstanceUid: string;
  sopClassUid: string;
  sopClassDesc: string;
  accessionNumber: string;
  institution: string;
  referringPhysician: string;
  studyDescription: string;
  seriesDescription: string;
  slideIdentifier: string;
  objectiveLensNA: string;
  focusDepth: string;
  pyramidLevels: number;
  specimenSite: string;
}

type WorkflowStep = 1 | 2 | 3 | 4 | 5;
type PipelineStage =
  | 'upload'
  | 'preprocessing'
  | 'tiling'
  | 'features'
  | 'classification'
  | 'complete';

// ── Real patient data from patient_cohort_30.json ───────────────
const PATIENT_CASES: PatientCase[] = [
  {
    caseId: 'LUNGEX-0001',
    age: 67,
    sex: 'M',
    smokingStatus: 'Former Smoker',
    clinicalStage: 'IIB',
    specimenType: 'Biopsy',
    collectionCenter: 'Bucharest',
    collectionDate: '2025-11-15',
    histologyType: 'Adenocarcinoma',
    differentiationGrade: 'G2',
  },
  {
    caseId: 'LUNGEX-0002',
    age: 72,
    sex: 'M',
    smokingStatus: 'Current Smoker',
    clinicalStage: 'IIIA',
    specimenType: 'Resection',
    collectionCenter: 'Cluj',
    collectionDate: '2025-11-12',
    histologyType: 'Squamous Cell Carcinoma',
    differentiationGrade: 'G2',
  },
  {
    caseId: 'LUNGEX-0006',
    age: 55,
    sex: 'F',
    smokingStatus: 'Never Smoker',
    clinicalStage: 'IA',
    specimenType: 'Biopsy',
    collectionCenter: 'Bucharest',
    collectionDate: '2025-11-22',
    histologyType: 'Adenocarcinoma',
    differentiationGrade: 'G1',
  },
  {
    caseId: 'LUNGEX-0010',
    age: 69,
    sex: 'M',
    smokingStatus: 'Former Smoker',
    clinicalStage: 'III',
    specimenType: 'Resection',
    collectionCenter: 'Oradea',
    collectionDate: '2025-11-19',
    histologyType: 'SCLC',
    differentiationGrade: 'G3',
  },
  {
    caseId: 'LUNGEX-0011',
    age: 56,
    sex: 'F',
    smokingStatus: 'Never Smoker',
    clinicalStage: 'IB',
    specimenType: 'Biopsy',
    collectionCenter: 'Bucharest',
    collectionDate: '2025-11-21',
    histologyType: 'Adenocarcinoma',
    differentiationGrade: 'G1',
  },
];

// ── Real DICOM metadata from interoperability_dicom_metadata.json ──
const DICOM_METADATA: Record<string, DicomMeta> = {
  'LUNGEX-0001': {
    patientId: 'LUNGEX-0001',
    studyDate: '2025-11-15',
    modality: 'SM',
    modalityDesc: 'Slide Microscopy',
    scanner: 'PANNORAMIC 150 DX',
    manufacturer: '3DHISTECH Ltd. (Hungary)',
    magnification: '40x',
    resolution: '0.247 \u03BCm/pixel',
    staining: 'Hematoxylin and Eosin (H&E)',
    dimensions: '262,144 x 131,072',
    totalPixels: '34.4 Gigapixels',
    pixelDepth: '24-bit RGB',
    compression: 'JPEG2000 Lossless (JP2K)',
    fileSize: '4,850.3 MB',
    studyInstanceUid: '1.2.826.0.1.3680043.8.498.12345.001',
    seriesInstanceUid: '1.2.826.0.1.3680043.8.498.12345.001.001',
    sopInstanceUid: '1.2.826.0.1.3680043.8.498.12345.001.001.001',
    sopClassUid: '1.2.840.10008.5.1.4.1.1.66.4',
    sopClassDesc: 'VL Whole Slide Microscopy Image Storage',
    accessionNumber: 'MED-PATH-2026-08421',
    institution: 'Qualipat - Laborator Anatomie Patologica',
    referringPhysician: 'Physician PHY-001, Oncology',
    studyDescription: 'Lung cancer screening - histopathology',
    seriesDescription: 'Right upper lobe biopsy - H&E stained',
    slideIdentifier: 'LUNGEX-0001-H&E-001',
    objectiveLensNA: '0.95',
    focusDepth: '5.2 \u03BCm',
    pyramidLevels: 7,
    specimenSite: 'Right upper lobe',
  },
  'LUNGEX-0002': {
    patientId: 'LUNGEX-0002',
    studyDate: '2025-11-12',
    modality: 'SM',
    modalityDesc: 'Slide Microscopy',
    scanner: 'PANNORAMIC 150 DX',
    manufacturer: '3DHISTECH Ltd. (Hungary)',
    magnification: '40x',
    resolution: '0.247 \u03BCm/pixel',
    staining: 'Hematoxylin and Eosin (H&E)',
    dimensions: '262,144 x 131,072',
    totalPixels: '34.4 Gigapixels',
    pixelDepth: '24-bit RGB',
    compression: 'JPEG2000 Lossless (JP2K)',
    fileSize: '5,120.4 MB',
    studyInstanceUid: '1.2.826.0.1.3680043.8.498.12346.001',
    seriesInstanceUid: '1.2.826.0.1.3680043.8.498.12346.001.001',
    sopInstanceUid: '1.2.826.0.1.3680043.8.498.12346.001.001.001',
    sopClassUid: '1.2.840.10008.5.1.4.1.1.66.4',
    sopClassDesc: 'VL Whole Slide Microscopy Image Storage',
    accessionNumber: 'MED-PATH-2026-08422',
    institution: 'Cluj County Clinical Hospital',
    referringPhysician: 'Physician PHY-002, Pulmonology',
    studyDescription: 'Lung cancer screening - histopathology',
    seriesDescription: 'Left main bronchus resection - H&E stained',
    slideIdentifier: 'LUNGEX-0002-H&E-001',
    objectiveLensNA: '0.95',
    focusDepth: '5.0 \u03BCm',
    pyramidLevels: 7,
    specimenSite: 'Left main bronchus',
  },
  'LUNGEX-0006': {
    patientId: 'LUNGEX-0006',
    studyDate: '2025-11-20',
    modality: 'SM',
    modalityDesc: 'Slide Microscopy',
    scanner: 'PANNORAMIC 150 DX',
    manufacturer: '3DHISTECH Ltd. (Hungary)',
    magnification: '40x',
    resolution: '0.247 \u03BCm/pixel',
    staining: 'Hematoxylin and Eosin (H&E)',
    dimensions: '262,144 x 131,072',
    totalPixels: '34.4 Gigapixels',
    pixelDepth: '24-bit RGB',
    compression: 'JPEG2000 Lossless (JP2K)',
    fileSize: '4,750.8 MB',
    studyInstanceUid: '1.2.826.0.1.3680043.8.498.12347.001',
    seriesInstanceUid: '1.2.826.0.1.3680043.8.498.12347.001.001',
    sopInstanceUid: '1.2.826.0.1.3680043.8.498.12347.001.001.001',
    sopClassUid: '1.2.840.10008.5.1.4.1.1.66.4',
    sopClassDesc: 'VL Whole Slide Microscopy Image Storage',
    accessionNumber: 'MED-PATH-2026-08427',
    institution: 'Qualipat - Laborator Anatomie Patologica',
    referringPhysician: 'Physician PHY-003, Thoracic Surgery',
    studyDescription: 'Lung cancer screening - histopathology',
    seriesDescription: 'Right upper lobe biopsy - H&E stained',
    slideIdentifier: 'LUNGEX-0006-H&E-001',
    objectiveLensNA: '0.95',
    focusDepth: '5.1 \u03BCm',
    pyramidLevels: 7,
    specimenSite: 'Right upper lobe',
  },
  'LUNGEX-0010': {
    patientId: 'LUNGEX-0010',
    studyDate: '2025-11-19',
    modality: 'SM',
    modalityDesc: 'Slide Microscopy',
    scanner: 'PANNORAMIC 150 DX',
    manufacturer: '3DHISTECH Ltd. (Hungary)',
    magnification: '40x',
    resolution: '0.247 \u03BCm/pixel',
    staining: 'Hematoxylin and Eosin (H&E)',
    dimensions: '262,144 x 131,072',
    totalPixels: '34.4 Gigapixels',
    pixelDepth: '24-bit RGB',
    compression: 'JPEG2000 Lossless (JP2K)',
    fileSize: '5,380.2 MB',
    studyInstanceUid: '1.2.826.0.1.3680043.8.498.12348.001',
    seriesInstanceUid: '1.2.826.0.1.3680043.8.498.12348.001.001',
    sopInstanceUid: '1.2.826.0.1.3680043.8.498.12348.001.001.001',
    sopClassUid: '1.2.840.10008.5.1.4.1.1.66.4',
    sopClassDesc: 'VL Whole Slide Microscopy Image Storage',
    accessionNumber: 'MED-PATH-2026-08433',
    institution: 'Oradea Municipal Hospital',
    referringPhysician: 'Physician PHY-004, Oncology',
    studyDescription: 'Lung cancer screening - histopathology',
    seriesDescription: 'Mediastinal mass resection - H&E stained',
    slideIdentifier: 'LUNGEX-0010-H&E-001',
    objectiveLensNA: '0.95',
    focusDepth: '4.8 \u03BCm',
    pyramidLevels: 7,
    specimenSite: 'Mediastinal mass',
  },
  'LUNGEX-0011': {
    patientId: 'LUNGEX-0011',
    studyDate: '2025-11-21',
    modality: 'SM',
    modalityDesc: 'Slide Microscopy',
    scanner: 'PANNORAMIC 150 DX',
    manufacturer: '3DHISTECH Ltd. (Hungary)',
    magnification: '40x',
    resolution: '0.247 \u03BCm/pixel',
    staining: 'Hematoxylin and Eosin (H&E)',
    dimensions: '262,144 x 131,072',
    totalPixels: '34.4 Gigapixels',
    pixelDepth: '24-bit RGB',
    compression: 'JPEG2000 Lossless (JP2K)',
    fileSize: '4,920.1 MB',
    studyInstanceUid: '1.2.826.0.1.3680043.8.498.12349.001',
    seriesInstanceUid: '1.2.826.0.1.3680043.8.498.12349.001.001',
    sopInstanceUid: '1.2.826.0.1.3680043.8.498.12349.001.001.001',
    sopClassUid: '1.2.840.10008.5.1.4.1.1.66.4',
    sopClassDesc: 'VL Whole Slide Microscopy Image Storage',
    accessionNumber: 'MED-PATH-2026-08435',
    institution: 'Qualipat - Laborator Anatomie Patologica',
    referringPhysician: 'Physician PHY-005, Pulmonology',
    studyDescription: 'Lung cancer screening - histopathology',
    seriesDescription: 'Right upper lobe biopsy - H&E stained',
    slideIdentifier: 'LUNGEX-0011-H&E-001',
    objectiveLensNA: '0.95',
    focusDepth: '5.3 \u03BCm',
    pyramidLevels: 7,
    specimenSite: 'Right upper lobe',
  },
};

// ── ROI annotation regions (from DICOM annotation data) ─────────
const ANNOTATION_REGIONS: ROI[] = [
  {
    id: 'ROI-001',
    label: 'adenocarcinoma_primary',
    displayLabel: 'Adenocarcinoma (Primary)',
    color: '#E74C3C',
    x: 60,
    y: 40,
    w: 240,
    h: 200,
    visible: true,
    areaPct: 32.4,
  },
  {
    id: 'ROI-002',
    label: 'stromal_reaction',
    displayLabel: 'Stromal Reaction',
    color: '#3498DB',
    x: 360,
    y: 160,
    w: 200,
    h: 170,
    visible: true,
    areaPct: 22.8,
  },
  {
    id: 'ROI-003',
    label: 'necrotic_zone',
    displayLabel: 'Necrotic Zone',
    color: '#F39C12',
    x: 180,
    y: 300,
    w: 170,
    h: 130,
    visible: true,
    areaPct: 14.6,
  },
  {
    id: 'ROI-004',
    label: 'normal_lung_parenchyma',
    displayLabel: 'Normal Lung Parenchyma',
    color: '#27AE60',
    x: 440,
    y: 20,
    w: 160,
    h: 130,
    visible: true,
    areaPct: 18.2,
  },
  {
    id: 'ROI-005',
    label: 'lymphocyte_infiltration',
    displayLabel: 'Lymphocyte Infiltration',
    color: '#9B59B6',
    x: 30,
    y: 280,
    w: 130,
    h: 120,
    visible: true,
    areaPct: 12.0,
  },
];

// ── Pipeline steps ──────────────────────────────────────────────
const PIPELINE_STAGES: { key: PipelineStage; label: string; detail: string }[] = [
  { key: 'upload', label: 'Upload', detail: 'Receiving WSI file' },
  { key: 'preprocessing', label: 'Preprocessing', detail: 'TRIDENT toolkit + Segmentare tesut (DeepLabV3)' },
  { key: 'tiling', label: 'Tile Generation', detail: '256\u00d7256 px patch-uri la 20\u00d7 (fara suprapunere)' },
  { key: 'features', label: 'Feature Extraction', detail: 'Foundation models: UNI / H-Optimus 0 / CONCH' },
  { key: 'classification', label: 'Classification', detail: 'Regresie logistica / MIL cu atentie' },
  { key: 'complete', label: 'Complete', detail: 'Rezultate disponibile' },
];

// ── Canvas drawing helpers ─────────────────────────────────────
function drawHistopathology(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
) {
  // Seeded pseudo-random for consistent rendering
  let s = seed;
  const rng = (min: number, max: number) => {
    s = (s * 16807 + 0) % 2147483647;
    return min + (s / 2147483647) * (max - min);
  };

  // Background - H&E eosin pink
  ctx.fillStyle = '#F0C8D0';
  ctx.fillRect(0, 0, w, h);

  // Tissue background texture
  for (let i = 0; i < 800; i++) {
    const x = rng(0, w);
    const y = rng(0, h);
    const r = rng(2, 16);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const pinks = ['#F2D0D8', '#E8B8C4', '#F5D8E0', '#ECC0CC', '#F0D0D4', '#EEDAE0'];
    ctx.fillStyle = pinks[Math.floor(rng(0, pinks.length))];
    ctx.fill();
  }

  // Glandular structures (lumens) - characteristic of adenocarcinoma
  const glands = [
    { cx: 140, cy: 100, rx: 50, ry: 38 },
    { cx: 100, cy: 190, rx: 32, ry: 28 },
    { cx: 240, cy: 80, rx: 42, ry: 48 },
    { cx: 200, cy: 170, rx: 28, ry: 24 },
    { cx: 420, cy: 230, rx: 48, ry: 35 },
    { cx: 350, cy: 320, rx: 30, ry: 28 },
    { cx: 500, cy: 100, rx: 44, ry: 36 },
    { cx: 480, cy: 60, rx: 32, ry: 26 },
    { cx: 140, cy: 360, rx: 36, ry: 30 },
    { cx: 490, cy: 380, rx: 40, ry: 34 },
    { cx: 320, cy: 140, rx: 25, ry: 22 },
    { cx: 560, cy: 180, rx: 30, ry: 25 },
  ];

  for (const g of glands) {
    // Lumen center
    ctx.beginPath();
    ctx.ellipse(g.cx, g.cy, g.rx, g.ry, rng(-0.3, 0.3), 0, Math.PI * 2);
    ctx.fillStyle = '#F8E8EC';
    ctx.fill();

    // Epithelial cell ring
    const n = Math.floor((g.rx + g.ry) * 0.9);
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      const dist = 1.0 + rng(-0.18, 0.18);
      const cx = g.cx + Math.cos(angle) * g.rx * dist;
      const cy = g.cy + Math.sin(angle) * g.ry * dist;

      // Cytoplasm
      ctx.beginPath();
      ctx.arc(cx, cy, rng(4, 8), 0, Math.PI * 2);
      ctx.fillStyle = rng(0, 1) > 0.3 ? '#E8A0B0' : '#D890A0';
      ctx.fill();

      // Nucleus (hematoxylin-stained, dark purple/blue)
      ctx.beginPath();
      ctx.arc(cx + rng(-2, 2), cy + rng(-2, 2), rng(2, 4.5), 0, Math.PI * 2);
      ctx.fillStyle = rng(0, 1) > 0.5 ? '#5B1D5B' : '#6B2D6B';
      ctx.fill();
    }
  }

  // Scattered stromal cells
  for (let i = 0; i < 400; i++) {
    const x = rng(0, w);
    const y = rng(0, h);
    ctx.beginPath();
    ctx.arc(x, y, rng(2.5, 5.5), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.5 ? '#E0A8B8' : '#D8A0B0';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + rng(-1, 1), y + rng(-1, 1), rng(1.5, 3), 0, Math.PI * 2);
    const purples = ['#5B1D4B', '#6B2D5B', '#7B3D6B', '#4B0D3B'];
    ctx.fillStyle = purples[Math.floor(rng(0, purples.length))];
    ctx.fill();
  }

  // Dense atypical cell clusters (adenocarcinoma region)
  for (let i = 0; i < 180; i++) {
    const x = rng(60, 300);
    const y = rng(40, 240);
    ctx.beginPath();
    ctx.arc(x, y, rng(2, 5), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.4 ? '#501040' : '#602050';
    ctx.fill();
  }

  // Lymphocyte infiltration zone (small dark nuclei)
  for (let i = 0; i < 100; i++) {
    const x = rng(30, 160);
    const y = rng(280, 400);
    ctx.beginPath();
    ctx.arc(x, y, rng(1.5, 3), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.5 ? '#3D0D3D' : '#4D1D4D';
    ctx.fill();
  }

  // Necrotic region (pale, amorphous)
  ctx.fillStyle = 'rgba(240, 220, 180, 0.4)';
  ctx.fillRect(180, 300, 170, 130);
  for (let i = 0; i < 60; i++) {
    const x = rng(185, 345);
    const y = rng(305, 425);
    ctx.beginPath();
    ctx.arc(x, y, rng(2, 6), 0, Math.PI * 2);
    ctx.fillStyle = rng(0, 1) > 0.5 ? '#C8A898' : '#D0B0A0';
    ctx.fill();
  }

  // Normal parenchyma (alveolar spaces top-right)
  for (let i = 0; i < 20; i++) {
    const cx = rng(445, 595);
    const cy = rng(25, 145);
    const r = rng(8, 18);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 245, 240, 0.5)';
    ctx.fill();
    ctx.strokeStyle = '#D8A8B8';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  // Stromal fibers (wavy collagen)
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(200, 150, 170, ${rng(0.3, 0.7)})`;
    const sx = rng(340, 560);
    const sy = rng(160, 330);
    ctx.moveTo(sx, sy);
    for (let j = 1; j <= 6; j++) {
      ctx.lineTo(sx + j * 10, sy + Math.sin(j * 1.8 + rng(0, 1)) * 7);
    }
    ctx.stroke();
  }

  // Blood vessels (scattered red-filled circles)
  for (let i = 0; i < 8; i++) {
    const cx = rng(50, w - 50);
    const cy = rng(50, h - 50);
    ctx.beginPath();
    ctx.arc(cx, cy, rng(4, 10), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 50, 50, ${rng(0.2, 0.4)})`;
    ctx.fill();
  }
}

function drawROIs(ctx: CanvasRenderingContext2D, rois: ROI[]) {
  ctx.save();
  for (const roi of rois) {
    if (!roi.visible) continue;

    // Semi-transparent fill
    ctx.fillStyle = roi.color + '18';
    ctx.fillRect(roi.x, roi.y, roi.w, roi.h);

    // Dashed border
    ctx.strokeStyle = roi.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(roi.x, roi.y, roi.w, roi.h);
    ctx.setLineDash([]);

    // Corner marks
    const cm = 10;
    ctx.lineWidth = 3;
    ctx.strokeStyle = roi.color;
    // Top-left
    ctx.beginPath();
    ctx.moveTo(roi.x, roi.y + cm);
    ctx.lineTo(roi.x, roi.y);
    ctx.lineTo(roi.x + cm, roi.y);
    ctx.stroke();
    // Top-right
    ctx.beginPath();
    ctx.moveTo(roi.x + roi.w - cm, roi.y);
    ctx.lineTo(roi.x + roi.w, roi.y);
    ctx.lineTo(roi.x + roi.w, roi.y + cm);
    ctx.stroke();
    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(roi.x, roi.y + roi.h - cm);
    ctx.lineTo(roi.x, roi.y + roi.h);
    ctx.lineTo(roi.x + cm, roi.y + roi.h);
    ctx.stroke();
    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(roi.x + roi.w - cm, roi.y + roi.h);
    ctx.lineTo(roi.x + roi.w, roi.y + roi.h);
    ctx.lineTo(roi.x + roi.w, roi.y + roi.h - cm);
    ctx.stroke();

    // Label pill
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    const textW = ctx.measureText(roi.displayLabel).width + 16;
    const pillH = 18;
    const pillX = roi.x;
    const pillY = roi.y - pillH - 4;

    ctx.fillStyle = roi.color;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, textW, pillH, 3);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(roi.displayLabel, pillX + 8, pillY + 13);

    // Area percentage badge
    ctx.font = '9px Inter, system-ui, sans-serif';
    const areaTxt = `${roi.areaPct}%`;
    const areaW = ctx.measureText(areaTxt).width + 10;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.roundRect(roi.x + roi.w - areaW - 4, roi.y + roi.h + 4, areaW, 15, 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(areaTxt, roi.x + roi.w - areaW + 1, roi.y + roi.h + 15);
  }
  ctx.restore();
}

function drawScaleBar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  zoom: number,
) {
  const baseUm = 200;
  const umPerPx = 0.247 * (1 / zoom);
  const barPx = baseUm / umPerPx;
  const clampedBar = Math.min(barPx, 180);
  const displayUm = Math.round(clampedBar * umPerPx);

  const x = w - clampedBar - 20;
  const y = h - 20;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 18, clampedBar + 16, 28, 4);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + clampedBar, y);
  ctx.stroke();
  // End ticks
  ctx.beginPath();
  ctx.moveTo(x, y - 4);
  ctx.lineTo(x, y + 4);
  ctx.moveTo(x + clampedBar, y - 4);
  ctx.lineTo(x + clampedBar, y + 4);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 10px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${displayUm} \u03BCm`, x + clampedBar / 2, y - 6);
  ctx.restore();
}

// ── Workflow step labels ────────────────────────────────────────
const WORKFLOW_STEPS: { step: WorkflowStep; label: string }[] = [
  { step: 1, label: 'Select Case' },
  { step: 2, label: 'WSI Viewer' },
  { step: 3, label: 'DICOM Metadata' },
  { step: 4, label: 'Segmentation' },
  { step: 5, label: 'AI Pipeline' },
];

// ── Component ──────────────────────────────────────────────────
export default function WSIViewer() {
  const navigate = useNavigate();

  // Workflow state
  const [activeStep, setActiveStep] = useState<WorkflowStep>(1);
  const [selectedCase, setSelectedCase] = useState<PatientCase | null>(null);
  const [caseDropdownOpen, setCaseDropdownOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadSimulated, setUploadSimulated] = useState(false);

  // Viewer state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ROI state
  const [rois, setRois] = useState<ROI[]>(ANNOTATION_REGIONS);
  const [showRois, setShowRois] = useState(false);

  // Pipeline state
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineStage, setPipelineStage] = useState<PipelineStage>('upload');
  const [pipelineComplete, setPipelineComplete] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCaseDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Draw canvas
  useEffect(() => {
    if (activeStep < 2 || !selectedCase) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = 640;
    const ch = 460;
    canvas.width = cw;
    canvas.height = ch;

    const seedMap: Record<string, number> = {
      'LUNGEX-0001': 42,
      'LUNGEX-0002': 137,
      'LUNGEX-0006': 256,
      'LUNGEX-0010': 789,
      'LUNGEX-0011': 1024,
    };
    drawHistopathology(ctx, cw, ch, seedMap[selectedCase.caseId] || 42);
    if (showRois) {
      drawROIs(ctx, rois);
    }
    drawScaleBar(ctx, cw, ch, zoom);
  }, [activeStep, selectedCase, rois, showRois, zoom]);

  // Pipeline animation
  useEffect(() => {
    if (!pipelineRunning) return;
    const stages: PipelineStage[] = [
      'upload',
      'preprocessing',
      'tiling',
      'features',
      'classification',
      'complete',
    ];
    let i = 0;
    setPipelineStage(stages[0]);
    const iv = setInterval(() => {
      i++;
      if (i < stages.length) {
        setPipelineStage(stages[i]);
      }
      if (i >= stages.length - 1) {
        clearInterval(iv);
        setPipelineRunning(false);
        setPipelineComplete(true);
      }
    }, 1200);
    return () => clearInterval(iv);
  }, [pipelineRunning]);

  // Handlers
  const selectCase = (c: PatientCase) => {
    setSelectedCase(c);
    setCaseDropdownOpen(false);
    setUploadSimulated(false);
    setShowRois(false);
    setPipelineComplete(false);
    setPipelineRunning(false);
    setPipelineStage('upload');
    setRois(ANNOTATION_REGIONS.map((r) => ({ ...r, visible: true })));
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleUploadSimulation = () => {
    if (!selectedCase) return;
    setUploadSimulated(true);
    setTimeout(() => setActiveStep(2), 600);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 4));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const handleFitScreen = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsPanning(true);
      panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    },
    [pan],
  );
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanning) return;
      setPan({
        x: e.clientX - panStart.current.x,
        y: e.clientY - panStart.current.y,
      });
    },
    [isPanning],
  );
  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  const toggleROI = (id: string) => {
    setRois((prev) =>
      prev.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r)),
    );
  };

  const startPipeline = () => {
    setPipelineRunning(true);
    setPipelineComplete(false);
    setPipelineStage('upload');
  };

  const dicom = selectedCase ? DICOM_METADATA[selectedCase.caseId] : null;

  const currentStageIdx = PIPELINE_STAGES.findIndex(
    (s) => s.key === pipelineStage,
  );

  const magnificationLabel =
    zoom <= 0.75 ? '5x' : zoom <= 1.25 ? '10x' : zoom <= 2 ? '20x' : '40x';

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* ── Workflow Step Indicator ── */}
      <div
        className="flex items-center rounded-lg px-4 py-3 gap-1"
        style={{ backgroundColor: 'var(--lungex-surface)' }}
      >
        {WORKFLOW_STEPS.map((ws, i) => {
          const isActive = ws.step === activeStep;
          const isDone = ws.step < activeStep;
          const isClickable = ws.step <= activeStep || (selectedCase && ws.step <= activeStep + 1);
          return (
            <div key={ws.step} className="flex items-center gap-1 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (isClickable && selectedCase) setActiveStep(ws.step);
                }}
                disabled={!isClickable || !selectedCase}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  isActive
                    ? 'ring-1 ring-[#0EA5E9]/40'
                    : ''
                } ${isClickable && selectedCase ? 'cursor-pointer hover:bg-white/5' : 'cursor-default'}`}
                style={{
                  backgroundColor: isActive
                    ? 'rgba(14,165,233,0.12)'
                    : isDone
                      ? 'rgba(22,163,74,0.08)'
                      : 'transparent',
                  color: isActive
                    ? '#0EA5E9'
                    : isDone
                      ? '#27AE60'
                      : 'var(--lungex-text-muted)',
                  opacity: !isClickable && !selectedCase ? 0.4 : 1,
                }}
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold flex-shrink-0"
                  style={{
                    backgroundColor: isActive
                      ? '#0EA5E9'
                      : isDone
                        ? '#27AE60'
                        : 'var(--lungex-surface-light)',
                    color: isActive || isDone ? '#1E293B' : 'var(--lungex-text-muted)',
                  }}
                >
                  {isDone ? '\u2713' : ws.step}
                </span>
                <span className="truncate hidden sm:inline">{ws.label}</span>
              </button>
              {i < WORKFLOW_STEPS.length - 1 && (
                <div
                  className="flex-1 h-px mx-1"
                  style={{
                    backgroundColor: isDone
                      ? '#27AE60'
                      : 'var(--lungex-surface-light)',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Step 1: Select Case ── */}
      {activeStep === 1 && (
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Upload / Select zone */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Drag-and-drop upload zone */}
            <div
              className={`relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-10 transition-all cursor-pointer ${
                isDragOver ? 'scale-[1.01]' : ''
              }`}
              style={{
                borderColor: isDragOver
                  ? '#0EA5E9'
                  : uploadSimulated
                    ? '#27AE60'
                    : 'var(--lungex-surface-light)',
                backgroundColor: isDragOver
                  ? 'rgba(14,165,233,0.06)'
                  : uploadSimulated
                    ? 'rgba(22,163,74,0.06)'
                    : 'rgba(26,35,50,0.6)',
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (selectedCase) handleUploadSimulation();
              }}
              onClick={() => {
                if (selectedCase) handleUploadSimulation();
              }}
            >
              {uploadSimulated ? (
                <>
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'rgba(22,163,74,0.15)' }}
                  >
                    <CheckCircle2 className="h-7 w-7" style={{ color: '#27AE60' }} />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold" style={{ color: '#27AE60' }}>
                      WSI Loaded Successfully
                    </p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--lungex-text-muted)' }}>
                      {dicom?.fileSize} &middot; {dicom?.dimensions} pixels &middot; {dicom?.compression}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'var(--lungex-surface-light)' }}
                  >
                    <Upload
                      className="h-6 w-6"
                      style={{ color: isDragOver ? '#0EA5E9' : 'var(--lungex-text-muted)' }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold" style={{ color: 'var(--lungex-text)' }}>
                      {selectedCase
                        ? 'Click to Load WSI Image'
                        : 'Drag & Drop WSI Image'}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--lungex-text-muted)' }}>
                      Supported formats: .svs, .ndpi, .tiff, .dcm &middot;{' '}
                      {selectedCase
                        ? `Ready to load ${selectedCase.caseId}`
                        : 'Or select a case from the list'}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Case selector dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCaseDropdownOpen(!caseDropdownOpen)}
                className="w-full flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/5"
                style={{
                  backgroundColor: 'var(--lungex-surface)',
                  color: selectedCase ? 'var(--lungex-text)' : 'var(--lungex-text-muted)',
                  border: '1px solid var(--lungex-surface-light)',
                }}
              >
                <div className="flex items-center gap-3">
                  <Database className="h-4 w-4" style={{ color: '#0EA5E9' }} />
                  <span>
                    {selectedCase
                      ? `${selectedCase.caseId} \u2014 ${selectedCase.histologyType}, Stage ${selectedCase.clinicalStage}`
                      : 'Select from available cases...'}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${caseDropdownOpen ? 'rotate-180' : ''}`}
                  style={{ color: 'var(--lungex-text-muted)' }}
                />
              </button>

              {caseDropdownOpen && (
                <div
                  className="absolute z-50 mt-1 w-full rounded-lg shadow-xl overflow-hidden"
                  style={{
                    backgroundColor: 'var(--lungex-surface)',
                    border: '1px solid var(--lungex-surface-light)',
                  }}
                >
                  {PATIENT_CASES.map((c) => (
                    <button
                      key={c.caseId}
                      type="button"
                      onClick={() => selectCase(c)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-white/5 ${
                        selectedCase?.caseId === c.caseId ? 'bg-white/5' : ''
                      }`}
                      style={{ color: 'var(--lungex-text)' }}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                        style={{
                          backgroundColor: 'rgba(30,64,175,0.3)',
                          color: '#0EA5E9',
                        }}
                      >
                        {c.sex}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs">{c.caseId}</div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: 'var(--lungex-text-muted)' }}
                        >
                          {c.histologyType} &middot; Stage {c.clinicalStage} &middot;{' '}
                          {c.age}y {c.sex} &middot; {c.collectionCenter}
                        </div>
                      </div>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0"
                        style={{
                          backgroundColor:
                            c.specimenType === 'Biopsy'
                              ? 'rgba(14,165,233,0.15)'
                              : 'rgba(52,152,219,0.15)',
                          color:
                            c.specimenType === 'Biopsy' ? '#0EA5E9' : '#3498DB',
                        }}
                      >
                        {c.specimenType}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Patient info card */}
          {selectedCase && (
            <div
              className="w-full lg:w-80 rounded-xl p-5 flex flex-col gap-3"
              style={{
                backgroundColor: 'var(--lungex-surface)',
                border: '1px solid var(--lungex-surface-light)',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <User className="h-4 w-4" style={{ color: '#0EA5E9' }} />
                <span
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--lungex-text)' }}
                >
                  Patient Information
                </span>
              </div>

              <InfoRow label="Patient ID" value={selectedCase.caseId} />
              <InfoRow label="Age" value={`${selectedCase.age} years`} />
              <InfoRow label="Sex" value={selectedCase.sex === 'M' ? 'Male' : 'Female'} />
              <InfoRow label="Histology" value={selectedCase.histologyType} highlight />
              <InfoRow label="Clinical Stage" value={`Stage ${selectedCase.clinicalStage}`} />
              <InfoRow label="Grade" value={selectedCase.differentiationGrade} />
              <InfoRow label="Specimen Type" value={selectedCase.specimenType} />
              <InfoRow label="Smoking Status" value={selectedCase.smokingStatus} />
              <InfoRow label="Collection Center" value={selectedCase.collectionCenter} />
              <InfoRow label="Collection Date" value={selectedCase.collectionDate} />

              <div className="mt-2 pt-3" style={{ borderTop: '1px solid var(--lungex-surface-light)' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (!uploadSimulated) {
                      handleUploadSimulation();
                    } else {
                      setActiveStep(2);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all hover:opacity-90"
                  style={{
                    backgroundColor: '#1E40AF',
                    color: '#0EA5E9',
                  }}
                >
                  {uploadSimulated ? 'Open WSI Viewer' : 'Load & Open Slide'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Step 2: WSI Viewer ── */}
      {activeStep >= 2 && selectedCase && (
        <div
          className={`flex flex-col gap-3 ${activeStep === 2 ? '' : 'hidden'}`}
        >
          {/* Toolbar */}
          <div
            className="flex items-center gap-2 rounded-lg px-3 py-2"
            style={{ backgroundColor: 'var(--lungex-surface)' }}
          >
            <FileImage className="h-4 w-4" style={{ color: '#0EA5E9' }} />
            <span
              className="text-xs font-medium truncate"
              style={{ color: 'var(--lungex-text)' }}
            >
              {dicom?.slideIdentifier || selectedCase.caseId}_H&amp;E.dcm
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium ml-2"
              style={{ backgroundColor: 'rgba(14,165,233,0.12)', color: '#0EA5E9' }}
            >
              {dicom?.magnification}
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'rgba(52,152,219,0.12)', color: '#3498DB' }}
            >
              {dicom?.staining}
            </span>
            <div className="flex-1" />

            {/* Zoom controls */}
            <div className="flex items-center gap-1 rounded-md px-1 py-0.5" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
              <button
                type="button"
                onClick={handleZoomOut}
                className="rounded p-1.5 transition-colors hover:bg-white/10"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
              </button>
              <span
                className="min-w-[52px] text-center text-[11px] font-mono"
                style={{ color: 'var(--lungex-text)' }}
              >
                {(zoom * 100).toFixed(0)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                className="rounded p-1.5 transition-colors hover:bg-white/10"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
              </button>
              <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--lungex-surface-light)' }} />
              <button
                type="button"
                onClick={handleZoomReset}
                className="rounded p-1.5 transition-colors hover:bg-white/10"
                title="Reset View"
              >
                <RotateCcw className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
              </button>
              <button
                type="button"
                onClick={handleFitScreen}
                className="rounded p-1.5 transition-colors hover:bg-white/10"
                title="Fit to Screen"
              >
                <Maximize2 className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
              </button>
            </div>
          </div>

          {/* Canvas viewport */}
          <div
            className="relative overflow-hidden rounded-lg cursor-grab active:cursor-grabbing"
            style={{
              backgroundColor: '#1E293B',
              border: '1px solid var(--lungex-surface-light)',
              minHeight: 420,
              maxHeight: 480,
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

            {/* Magnification overlay */}
            <div
              className="absolute top-3 left-3 flex items-center gap-2 rounded-md px-2.5 py-1.5"
              style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
            >
              <Microscope className="h-3.5 w-3.5" style={{ color: '#0EA5E9' }} />
              <span className="text-[11px] font-mono font-semibold" style={{ color: '#FFFFFF' }}>
                {magnificationLabel}
              </span>
              <span className="text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.5)' }}>
                ({(zoom * 100).toFixed(0)}%)
              </span>
            </div>

            {/* Coordinates overlay */}
            <div
              className="absolute top-3 right-3 rounded-md px-2.5 py-1.5 text-[10px] font-mono"
              style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: 'rgba(255,255,255,0.6)' }}
            >
              {dicom?.dimensions} px
            </div>

            {/* ROI toggle in viewport */}
            <button
              type="button"
              onClick={() => {
                setShowRois(!showRois);
                if (!showRois) setActiveStep(4);
              }}
              className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-black/80"
              style={{
                backgroundColor: showRois ? 'rgba(14,165,233,0.2)' : 'rgba(0,0,0,0.7)',
                border: showRois ? '1px solid rgba(14,165,233,0.4)' : '1px solid transparent',
              }}
            >
              <Layers
                className="h-3.5 w-3.5"
                style={{ color: showRois ? '#0EA5E9' : 'rgba(255,255,255,0.6)' }}
              />
              <span
                className="text-[11px] font-medium"
                style={{ color: showRois ? '#0EA5E9' : 'rgba(255,255,255,0.6)' }}
              >
                {showRois ? 'ROI Visible' : 'Show ROI'}
              </span>
            </button>
          </div>

          {/* Navigation to other steps */}
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--lungex-surface)', color: 'var(--lungex-text)', border: '1px solid var(--lungex-surface-light)' }}
            >
              <Info className="h-3.5 w-3.5" style={{ color: '#3498DB' }} />
              View DICOM Metadata
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRois(true);
                setActiveStep(4);
              }}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--lungex-surface)', color: 'var(--lungex-text)', border: '1px solid var(--lungex-surface-light)' }}
            >
              <Scan className="h-3.5 w-3.5" style={{ color: '#E74C3C' }} />
              View Segmentation
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(5)}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90"
              style={{ backgroundColor: '#1E40AF', color: '#0EA5E9' }}
            >
              <Brain className="h-3.5 w-3.5" />
              Run AI Pipeline
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: DICOM Metadata Panel ── */}
      {activeStep === 3 && selectedCase && dicom && (
        <div className="flex flex-col lg:flex-row gap-4">
          <div
            className="flex-1 rounded-xl p-5 overflow-y-auto"
            style={{
              backgroundColor: 'var(--lungex-surface)',
              border: '1px solid var(--lungex-surface-light)',
              maxHeight: 'calc(100vh - 280px)',
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-4 w-4" style={{ color: '#3498DB' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--lungex-text)' }}>
                DICOM Metadata
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-mono ml-2"
                style={{ backgroundColor: 'rgba(52,152,219,0.12)', color: '#3498DB' }}
              >
                DICOM PS3.1-2023b
              </span>
            </div>

            {/* Patient Module */}
            <DicomSection title="Patient Module" icon={<User className="h-3.5 w-3.5" />}>
              <DicomTag tag="(0010,0010)" name="PatientName" value={`Patient^${dicom.patientId}`} />
              <DicomTag tag="(0010,0020)" name="PatientID" value={dicom.patientId} />
              <DicomTag tag="(0010,1010)" name="PatientAge" value={`${selectedCase.age.toString().padStart(3, '0')}Y`} />
              <DicomTag tag="(0010,0040)" name="PatientSex" value={selectedCase.sex} />
            </DicomSection>

            {/* Study Module */}
            <DicomSection title="Study Module" icon={<Activity className="h-3.5 w-3.5" />}>
              <DicomTag tag="(0008,0020)" name="StudyDate" value={dicom.studyDate.replace(/-/g, '')} />
              <DicomTag tag="(0008,0060)" name="Modality" value={`${dicom.modality} (${dicom.modalityDesc})`} />
              <DicomTag tag="(0008,0050)" name="AccessionNumber" value={dicom.accessionNumber} />
              <DicomTag tag="(0008,0080)" name="InstitutionName" value={dicom.institution} />
              <DicomTag tag="(0008,0090)" name="ReferringPhysician" value={dicom.referringPhysician} />
              <DicomTag tag="(0008,1030)" name="StudyDescription" value={dicom.studyDescription} />
              <DicomTag tag="(0008,103E)" name="SeriesDescription" value={dicom.seriesDescription} />
            </DicomSection>

            {/* Image Module */}
            <DicomSection title="Image Module" icon={<Grid3X3 className="h-3.5 w-3.5" />}>
              <DicomTag tag="(0028,0010)" name="Rows" value={dicom.dimensions.split(' x ')[1]} />
              <DicomTag tag="(0028,0011)" name="Columns" value={dicom.dimensions.split(' x ')[0]} />
              <DicomTag tag="(0028,0002)" name="SamplesPerPixel" value="3 (RGB)" />
              <DicomTag tag="(0028,0004)" name="PhotometricInterpretation" value="RGB" />
              <DicomTag tag="(0028,0100)" name="BitsAllocated" value="8" />
              <DicomTag tag="(0028,0030)" name="PixelSpacing" value="0.000247 \\ 0.000247 mm" />
              <DicomTag tag="(0028,2110)" name="LossyImageCompression" value="00 (Lossless)" />
              <DicomTag tag="(0028,2114)" name="LossyImageCompressionMethod" value="JP2K" />
            </DicomSection>

            {/* Microscopy Module */}
            <DicomSection title="Whole Slide Microscopy Module" icon={<Microscope className="h-3.5 w-3.5" />}>
              <DicomTag tag="(0008,1090)" name="ManufacturerModelName" value={dicom.scanner} />
              <DicomTag tag="(0018,0050)" name="MicroscopyMagnification" value={dicom.magnification} />
              <DicomTag tag="(0018,1015)" name="ObjectiveLensPower" value="40" />
              <DicomTag tag="(0018,1016)" name="ObjectiveLensNumericalAperture" value={dicom.objectiveLensNA} />
              <DicomTag tag="(0018,1149)" name="ImageFocusDepth" value={dicom.focusDepth} />
              <DicomTag tag="(0040,0550)" name="SlideIdentifier" value={dicom.slideIdentifier} />
              <DicomTag tag="(0048,0106)" name="OpticalPathIdentifier" value="H&E_stain_001" />
              <DicomTag tag="(0048,0015)" name="StainCodeSequence" value={dicom.staining} />
            </DicomSection>

            {/* UID Module */}
            <DicomSection title="Unique Identifiers" icon={<Hash className="h-3.5 w-3.5" />}>
              <DicomTag tag="(0008,0016)" name="SOPClassUID" value={dicom.sopClassUid} mono />
              <DicomTag tag="(0008,0016)" name="" value={dicom.sopClassDesc} />
              <DicomTag tag="(0008,0018)" name="SOPInstanceUID" value={dicom.sopInstanceUid} mono />
              <DicomTag tag="(0020,000D)" name="StudyInstanceUID" value={dicom.studyInstanceUid} mono />
              <DicomTag tag="(0020,000E)" name="SeriesInstanceUID" value={dicom.seriesInstanceUid} mono />
            </DicomSection>
          </div>

          {/* File properties sidebar */}
          <div
            className="w-full lg:w-72 rounded-xl p-5 flex flex-col gap-3"
            style={{
              backgroundColor: 'var(--lungex-surface)',
              border: '1px solid var(--lungex-surface-light)',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <FileImage className="h-4 w-4" style={{ color: '#0EA5E9' }} />
              <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                File Properties
              </span>
            </div>

            <InfoRow label="File Size" value={dicom.fileSize} />
            <InfoRow label="Total Pixels" value={dicom.totalPixels} />
            <InfoRow label="Pixel Depth" value={dicom.pixelDepth} />
            <InfoRow label="Compression" value={dicom.compression} />
            <InfoRow label="Scanner" value={`${dicom.scanner} (${dicom.manufacturer.split(' (')[0]})`} />
            <InfoRow label="Resolution" value={dicom.resolution} />
            <InfoRow label="Pyramid Levels" value={String(dicom.pyramidLevels)} />
            <InfoRow label="Specimen Site" value={dicom.specimenSite} />

            <div className="my-2 h-px" style={{ backgroundColor: 'var(--lungex-surface-light)' }} />

            <div className="flex items-center gap-2 mb-1">
              <Microscope className="h-4 w-4" style={{ color: '#0EA5E9' }} />
              <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                Preparation Steps
              </span>
            </div>

            <PrepStep num={1} text="Tissue fixation in 10% neutral buffered formalin (24h)" />
            <PrepStep num={2} text="Dehydration and paraffin embedding (12h)" />
            <PrepStep num={3} text="Microtome sectioning at 4 \u03BCm thickness" />
            <PrepStep num={4} text="H&E staining by automated CLEARVU system (45 min)" />

            <div className="mt-3">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90"
                style={{ backgroundColor: 'var(--lungex-surface-light)', color: 'var(--lungex-text)' }}
              >
                Back to Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 4: Automated Segmentation ── */}
      {activeStep === 4 && selectedCase && (
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Canvas with ROIs */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            {/* Toolbar */}
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-2"
              style={{ backgroundColor: 'var(--lungex-surface)' }}
            >
              <Scan className="h-4 w-4" style={{ color: '#E74C3C' }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--lungex-text)' }}>
                Automated Tissue Segmentation
              </span>
              <div className="flex-1" />
              <div className="flex items-center gap-1 rounded-md px-1 py-0.5" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <button type="button" onClick={handleZoomOut} className="rounded p-1.5 hover:bg-white/10">
                  <ZoomOut className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
                <span className="min-w-[48px] text-center text-[11px] font-mono" style={{ color: 'var(--lungex-text)' }}>
                  {(zoom * 100).toFixed(0)}%
                </span>
                <button type="button" onClick={handleZoomIn} className="rounded p-1.5 hover:bg-white/10">
                  <ZoomIn className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
                <button type="button" onClick={handleZoomReset} className="rounded p-1.5 hover:bg-white/10">
                  <RotateCcw className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
                </button>
              </div>
            </div>

            {/* Canvas */}
            <div
              className="relative overflow-hidden rounded-lg cursor-grab active:cursor-grabbing"
              style={{
                backgroundColor: '#1E293B',
                border: '1px solid var(--lungex-surface-light)',
                minHeight: 380,
                maxHeight: 460,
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
              <div
                className="absolute top-3 left-3 rounded-md px-2.5 py-1.5 text-[11px] font-semibold"
                style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: '#0EA5E9' }}
              >
                {rois.filter((r) => r.visible).length} / {rois.length} regions visible
              </div>
            </div>
          </div>

          {/* ROI sidebar */}
          <div
            className="w-full lg:w-80 rounded-xl p-5 flex flex-col gap-3 overflow-y-auto"
            style={{
              backgroundColor: 'var(--lungex-surface)',
              border: '1px solid var(--lungex-surface-light)',
              maxHeight: 'calc(100vh - 280px)',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-4 w-4" style={{ color: '#0EA5E9' }} />
              <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                Annotation Regions
              </span>
            </div>

            <p className="text-[11px] mb-2" style={{ color: 'var(--lungex-text-muted)' }}>
              ROI bounding boxes generated from DICOM annotation data.
              Click a region to toggle visibility on the slide.
            </p>

            {rois.map((roi) => (
              <button
                key={roi.id}
                type="button"
                onClick={() => toggleROI(roi.id)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all hover:bg-white/5 w-full"
                style={{
                  opacity: roi.visible ? 1 : 0.5,
                  border: roi.visible
                    ? `1px solid ${roi.color}30`
                    : '1px solid transparent',
                  backgroundColor: roi.visible ? `${roi.color}08` : 'transparent',
                }}
              >
                <span
                  className="h-4 w-4 flex-shrink-0 rounded"
                  style={{
                    backgroundColor: roi.color,
                    opacity: roi.visible ? 1 : 0.3,
                  }}
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <span
                    className="text-xs font-semibold truncate"
                    style={{ color: 'var(--lungex-text)' }}
                  >
                    {roi.displayLabel}
                  </span>
                  <span className="text-[10px]" style={{ color: 'var(--lungex-text-muted)' }}>
                    {roi.id} &middot; {roi.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className="text-[11px] font-mono font-semibold"
                    style={{ color: roi.color }}
                  >
                    {roi.areaPct}%
                  </span>
                  {roi.visible ? (
                    <Eye className="h-3.5 w-3.5" style={{ color: 'var(--lungex-text-muted)' }} />
                  ) : (
                    <EyeOff
                      className="h-3.5 w-3.5"
                      style={{ color: 'var(--lungex-text-muted)', opacity: 0.4 }}
                    />
                  )}
                </div>
              </button>
            ))}

            {/* Area summary */}
            <div
              className="mt-2 rounded-lg p-3"
              style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--lungex-text-muted)' }}>
                Area Distribution
              </div>
              <div className="flex gap-1 h-3 rounded-full overflow-hidden">
                {rois.map((roi) => (
                  <div
                    key={roi.id}
                    style={{
                      width: `${roi.areaPct}%`,
                      backgroundColor: roi.visible ? roi.color : `${roi.color}40`,
                    }}
                    title={`${roi.displayLabel}: ${roi.areaPct}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                {rois.map((roi) => (
                  <div key={roi.id} className="flex items-center gap-1">
                    <span
                      className="h-2 w-2 rounded-sm"
                      style={{ backgroundColor: roi.color }}
                    />
                    <span className="text-[10px]" style={{ color: 'var(--lungex-text-muted)' }}>
                      {roi.areaPct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-2">
              <button
                type="button"
                onClick={() => setActiveStep(5)}
                className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all hover:opacity-90"
                style={{ backgroundColor: '#1E40AF', color: '#0EA5E9' }}
              >
                <Brain className="h-3.5 w-3.5" />
                Proceed to AI Pipeline
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 5: AI Processing Pipeline ── */}
      {activeStep === 5 && selectedCase && (
        <div className="flex flex-col gap-4">
          {/* Pipeline stages */}
          <div
            className="rounded-xl p-6"
            style={{
              backgroundColor: 'var(--lungex-surface)',
              border: '1px solid var(--lungex-surface-light)',
            }}
          >
            <div className="flex items-center gap-2 mb-5">
              <Cpu className="h-4 w-4" style={{ color: '#0EA5E9' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--lungex-text)' }}>
                AI Processing Pipeline
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-mono ml-2"
                style={{
                  backgroundColor: pipelineComplete
                    ? 'rgba(22,163,74,0.15)'
                    : pipelineRunning
                      ? 'rgba(14,165,233,0.15)'
                      : 'rgba(136,153,170,0.15)',
                  color: pipelineComplete
                    ? '#27AE60'
                    : pipelineRunning
                      ? '#0EA5E9'
                      : 'var(--lungex-text-muted)',
                }}
              >
                {pipelineComplete
                  ? 'Completed'
                  : pipelineRunning
                    ? 'Processing...'
                    : 'Ready'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {PIPELINE_STAGES.map((stage, i) => {
                const isDone =
                  pipelineComplete || (pipelineRunning && i < currentStageIdx);
                const isActive = pipelineRunning && i === currentStageIdx;
                const isPending = !isDone && !isActive;
                return (
                  <div
                    key={stage.key}
                    className="flex flex-col items-center gap-2 rounded-lg p-3 transition-all"
                    style={{
                      backgroundColor: isDone
                        ? 'rgba(22,163,74,0.08)'
                        : isActive
                          ? 'rgba(14,165,233,0.08)'
                          : 'rgba(0,0,0,0.15)',
                      border: isActive
                        ? '1px solid rgba(14,165,233,0.3)'
                        : '1px solid transparent',
                    }}
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: isDone
                          ? 'rgba(22,163,74,0.15)'
                          : isActive
                            ? 'rgba(14,165,233,0.15)'
                            : 'rgba(136,153,170,0.08)',
                      }}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5" style={{ color: '#27AE60' }} />
                      ) : isActive ? (
                        <Loader2
                          className="h-5 w-5 animate-spin"
                          style={{ color: '#0EA5E9' }}
                        />
                      ) : (
                        <div
                          className="h-5 w-5 rounded-full border-2"
                          style={{ borderColor: 'var(--lungex-surface-light)' }}
                        />
                      )}
                    </div>
                    <span
                      className="text-[11px] font-semibold text-center"
                      style={{
                        color: isDone
                          ? '#27AE60'
                          : isActive
                            ? '#0EA5E9'
                            : 'var(--lungex-text-muted)',
                        opacity: isPending ? 0.5 : 1,
                      }}
                    >
                      {stage.label}
                    </span>
                    <span
                      className="text-[9px] text-center"
                      style={{ color: 'var(--lungex-text-muted)', opacity: 0.7 }}
                    >
                      {stage.detail}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Progress bar */}
            {(pipelineRunning || pipelineComplete) && (
              <div className="mt-4">
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--lungex-surface-light)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: pipelineComplete
                        ? '100%'
                        : `${((currentStageIdx + 0.5) / PIPELINE_STAGES.length) * 100}%`,
                      backgroundColor: pipelineComplete ? '#27AE60' : '#0EA5E9',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Pipeline info & actions */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Processing details */}
            <div
              className="flex-1 rounded-xl p-5"
              style={{
                backgroundColor: 'var(--lungex-surface)',
                border: '1px solid var(--lungex-surface-light)',
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Tag className="h-4 w-4" style={{ color: '#0EA5E9' }} />
                <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                  Processing Configuration
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                <InfoRow label="Pre-procesare" value="TRIDENT toolkit (open-source)" />
                <InfoRow label="Segmentare tesut" value="DeepLabV3 (COCO-pretrained)" />
                <InfoRow label="Tile Size" value="256 × 256 pixeli" />
                <InfoRow label="Magnificatie" value="20× (fara suprapunere)" />
                <InfoRow label="Extractie coordonate" value="Coord-based (eficienta computationala)" />
                <InfoRow label="Foundation Models" value="UNI, H-Optimus 0, CONCH, Phikon" />
                <InfoRow label="Feature Dimensions" value="768-3584 dim embeddings" />
                <InfoRow label="Clasificare" value="Regresie logistica → MIL cu atentie (TRL5)" />
              </div>
            </div>

            {/* Case summary */}
            <div
              className="w-full md:w-72 rounded-xl p-5 flex flex-col gap-3"
              style={{
                backgroundColor: 'var(--lungex-surface)',
                border: '1px solid var(--lungex-surface-light)',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4" style={{ color: '#0EA5E9' }} />
                <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--lungex-text)' }}>
                  Current Case
                </span>
              </div>

              <InfoRow label="Case ID" value={selectedCase.caseId} />
              <InfoRow label="Histology" value={selectedCase.histologyType} />
              <InfoRow label="Stage" value={selectedCase.clinicalStage} />
              <InfoRow label="Slide" value={dicom?.slideIdentifier || ''} />

              <div className="mt-auto pt-3 flex flex-col gap-2">
                {!pipelineRunning && !pipelineComplete && (
                  <button
                    type="button"
                    onClick={startPipeline}
                    className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all hover:opacity-90"
                    style={{ backgroundColor: '#1E40AF', color: '#0EA5E9' }}
                  >
                    <Cpu className="h-4 w-4" />
                    Start Processing
                  </button>
                )}
                {pipelineRunning && (
                  <div
                    className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                    style={{ backgroundColor: 'rgba(14,165,233,0.1)', color: '#0EA5E9' }}
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </div>
                )}
                {pipelineComplete && (
                  <button
                    type="button"
                    onClick={() => navigate('/prediction')}
                    className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-all hover:scale-[1.02] hover:shadow-lg"
                    style={{
                      backgroundColor: '#0EA5E9',
                      color: '#1E293B',
                    }}
                  >
                    <Brain className="h-4 w-4" />
                    Proceed to AI Prediction
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helper Components ──────────────────────────────────────────

function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-[10px] uppercase tracking-wider"
        style={{ color: 'var(--lungex-text-muted)' }}
      >
        {label}
      </span>
      <span
        className="text-xs font-medium"
        style={{ color: highlight ? '#0EA5E9' : 'var(--lungex-text)' }}
      >
        {value}
      </span>
    </div>
  );
}

function DicomSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-2 mb-2 pb-1"
        style={{ borderBottom: '1px solid var(--lungex-surface-light)' }}
      >
        <span style={{ color: '#0EA5E9' }}>{icon}</span>
        <span
          className="text-[11px] font-semibold tracking-wider uppercase"
          style={{ color: 'var(--lungex-text)' }}
        >
          {title}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 pl-1">{children}</div>
    </div>
  );
}

function DicomTag({
  tag,
  name,
  value,
  mono,
}: {
  tag: string;
  name: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2 text-[11px]">
      <span
        className="font-mono flex-shrink-0 w-[82px]"
        style={{ color: 'var(--lungex-text-muted)', opacity: 0.7 }}
      >
        {tag}
      </span>
      {name && (
        <span
          className="flex-shrink-0 w-[180px] truncate"
          style={{ color: 'var(--lungex-text-muted)' }}
        >
          {name}
        </span>
      )}
      <span
        className={`flex-1 break-all ${mono ? 'font-mono text-[10px]' : ''}`}
        style={{ color: 'var(--lungex-text)' }}
      >
        {value}
      </span>
    </div>
  );
}

function PrepStep({ num, text }: { num: number; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold flex-shrink-0 mt-0.5"
        style={{ backgroundColor: 'rgba(30,64,175,0.3)', color: '#0EA5E9' }}
      >
        {num}
      </span>
      <span className="text-[11px]" style={{ color: 'var(--lungex-text-muted)' }}>
        {text}
      </span>
    </div>
  );
}
