// ============================================================
// M3 - AI Multimodal Prediction with Explainability (XAI)
// LUNGEX Platform
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  Brain,
  FlaskConical,
  Eye,
  MessageSquareText,
  UserCheck,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Flag,
  Activity,
  Layers,
  Microscope,
  Dna,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  FileText,
  Sparkles,
  Info,
} from 'lucide-react';

// ── LUNGEX Color Scheme ──────────────────────────────────────
const COLORS = {
  primary: '#1E40AF',
  primaryLight: '#3B82F6',
  accent: '#0EA5E9',
  accentLight: '#38BDF8',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#CBD5E1',
  text: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textDim: '#94A3B8',
  success: '#16A34A',
  danger: '#DC2626',
  warning: '#F59E0B',
  error: '#DC2626',
  surfaceLight: '#F1F5F9',
};

// ── Case Data (from real JSON data) ──────────────────────────
interface CaseData {
  caseId: string;
  patientSummary: string;
  age: number;
  sex: string;
  histologyType: string;
  stage: string;
  smokingStatus: string;
  histologyPrediction: {
    predictedType: string;
    confidence: number;
    top3: { className: string; probability: number }[];
    correct: boolean;
  };
  gradePrediction: {
    predictedGrade: string;
    confidence: number;
    distribution: { G1: number; G2: number; G3: number };
    correct: boolean;
  };
  molecularPrediction: {
    egfr: { predicted: string; confidence: number; correct: boolean };
    stk11: { predicted: string; confidence: number; correct: boolean };
    tp53: { predicted: string; confidence: number; correct: boolean };
  };
  multimodalScore: number;
  bayesian: { mean: number; lower95: number; upper95: number; entropy: number };
  shapFeatures: { feature: string; importance: number; direction: string; interpretation: string }[];
  gradcamDescription: string;
  gradcamRegions: { region: string; intensity: number; feature: string; significance: string }[];
  attentionSummary: { totalTokens: number; attended: number; entropy: number; interpretation: string };
  counterfactuals: { change: string; result: string; interpretation: string }[];
  clinicalNarrative: string;
  decisionPath: string;
  molecularDetails: {
    egfrMutation: string | null;
    egfrVAF: number | null;
    stk11Mutation: string | null;
    tp53Mutation: string | null;
    tp53VAF: number | null;
  };
}

const CASES: CaseData[] = [
  {
    caseId: 'LUNGEX-0001',
    patientSummary: '67M adenocarcinoma IIB, EGFR exon19del, former smoker',
    age: 67,
    sex: 'Male',
    histologyType: 'Adenocarcinoma',
    stage: 'IIB',
    smokingStatus: 'Former smoker',
    histologyPrediction: {
      predictedType: 'Adenocarcinoma',
      confidence: 0.947,
      top3: [
        { className: 'Adenocarcinoma', probability: 0.947 },
        { className: 'NSCLC-NOS', probability: 0.038 },
        { className: 'Squamous', probability: 0.015 },
      ],
      correct: true,
    },
    gradePrediction: {
      predictedGrade: 'G2',
      confidence: 0.892,
      distribution: { G1: 0.062, G2: 0.892, G3: 0.046 },
      correct: true,
    },
    molecularPrediction: {
      egfr: { predicted: 'Mutation', confidence: 0.913, correct: true },
      stk11: { predicted: 'Wildtype', confidence: 0.867, correct: true },
      tp53: { predicted: 'Mutation', confidence: 0.841, correct: true },
    },
    multimodalScore: 0.920,
    bayesian: { mean: 0.913, lower95: 0.842, upper95: 0.968, entropy: 0.285 },
    shapFeatures: [
      { feature: 'Nuclear Size Variation', importance: 0.284, direction: 'positive', interpretation: 'High nuclear size variation strongly pushes toward adenocarcinoma classification' },
      { feature: 'Chromatin Condensation', importance: 0.156, direction: 'positive', interpretation: 'Condensed chromatin pattern supports malignant phenotype' },
      { feature: 'Nucleolar Prominence', importance: 0.124, direction: 'positive', interpretation: 'Prominent nucleoli indicate active transcription, consistent with EGFR+ status' },
      { feature: 'Glandular Formation', importance: 0.118, direction: 'positive', interpretation: 'Clear glandular architecture is pathognomonic for adenocarcinoma' },
      { feature: 'Mucin Staining', importance: 0.089, direction: 'positive', interpretation: 'Mucin presence strengthens adenocarcinoma diagnosis' },
      { feature: 'Mitotic Figure Density', importance: 0.062, direction: 'positive', interpretation: 'Moderate mitotic activity supports G2 grading' },
      { feature: 'EGFR Pathway Score', importance: 0.052, direction: 'positive', interpretation: 'Transcriptomic EGFR pathway activation aligns with EGFR mutation status' },
      { feature: 'Stromal Infiltration', importance: -0.035, direction: 'negative', interpretation: 'Limited stromal response slightly reduces malignancy score' },
      { feature: 'Lymphocyte Density', importance: -0.028, direction: 'negative', interpretation: 'Low immune infiltration weakly reduces confidence' },
      { feature: 'Necrosis Fraction', importance: -0.012, direction: 'negative', interpretation: 'Minimal necrosis is slightly atypical for stage IIB' },
    ],
    gradcamDescription: 'Activation concentrated in three regions: (1) pleural margin with cuboidal epithelium (high intensity, 85% max), (2) glandular structures with mucin (78% max), (3) areas of nuclear pleomorphism at 700x magnification (72% max). Minimal activation in stromal regions (<15%) indicating model focuses on tumor epithelium.',
    gradcamRegions: [
      { region: 'Pleural Invasion Zone', intensity: 0.85, feature: 'Cuboidal cells with high nucleus-to-cytoplasm ratio', significance: 'Invasion pattern supports adenocarcinoma diagnosis' },
      { region: 'Mucin-Secreting Glands', intensity: 0.78, feature: 'Extracellular mucin production', significance: 'Characteristic of adenocarcinoma differentiation' },
      { region: 'Nuclear Pleomorphism Zone', intensity: 0.72, feature: 'Variable nuclear sizes, hyperchromatic nuclei', significance: 'Indicates malignancy and intermediate grade' },
    ],
    attentionSummary: { totalTokens: 256, attended: 23, entropy: 1.24, interpretation: 'Low entropy indicates focused attention on specific diagnostic regions rather than diffuse processing' },
    counterfactuals: [
      { change: 'Remove nuclear pleomorphism (uniform nuclear sizes)', result: 'Prediction drops to NSCLC-NOS with 68% confidence', interpretation: 'Nuclear pleomorphism is critical for adenocarcinoma vs. undifferentiated classification' },
      { change: 'Remove mucin production and glandular formation', result: 'Prediction becomes Squamous with 61% confidence', interpretation: 'Glandular architecture and mucin are key discriminators from squamous histology' },
      { change: 'Reduce chromatin condensation to dispersed pattern', result: 'Confidence drops to 87% (still adenocarcinoma)', interpretation: 'Chromatin pattern is supportive but not absolutely required' },
      { change: 'Increase stromal infiltration and lymphocyte density', result: 'Confidence remains 93%, minimal impact', interpretation: 'Immune context does not substantially alter core histological classification' },
    ],
    clinicalNarrative: 'This 67-year-old male with a history of smoking presents with a stage IIB adenocarcinoma showing classic morphology: well-formed glandular structures with mucin production, moderately pleomorphic nuclei consistent with grade 2 differentiation, and invasion into pleural tissue. The AI model identifies adenocarcinoma with 94.7% confidence based primarily on glandular architecture (74% importance) and nuclear features (43% cumulative importance). Molecular testing reveals EGFR exon 19 deletion, consistent with the transcriptomic signature showing strong EGFR/MAPK pathway activation. The model appropriately synthesizes histological, molecular, and transcriptomic evidence to support the diagnostic impression. No features suggestive of alternative diagnoses are identified.',
    decisionPath: 'High nuclear pleomorphism + increased chromatin density -> adenocarcinoma signature confirmed by EGFR pathway activation in transcriptomics',
    molecularDetails: { egfrMutation: 'Exon 19 Deletion', egfrVAF: 42.3, stk11Mutation: null, tp53Mutation: 'p.R248W', tp53VAF: 35.1 },
  },
  {
    caseId: 'LUNGEX-0002',
    patientSummary: '72M squamous IIIA, STK11 Q100*, TP53 R175H, current smoker',
    age: 72,
    sex: 'Male',
    histologyType: 'Squamous Cell Carcinoma',
    stage: 'IIIA',
    smokingStatus: 'Current smoker',
    histologyPrediction: {
      predictedType: 'Squamous Cell Carcinoma',
      confidence: 0.891,
      top3: [
        { className: 'Squamous', probability: 0.891 },
        { className: 'Adenocarcinoma', probability: 0.084 },
        { className: 'NSCLC-NOS', probability: 0.025 },
      ],
      correct: true,
    },
    gradePrediction: {
      predictedGrade: 'G2',
      confidence: 0.754,
      distribution: { G1: 0.108, G2: 0.754, G3: 0.138 },
      correct: true,
    },
    molecularPrediction: {
      egfr: { predicted: 'Wildtype', confidence: 0.878, correct: true },
      stk11: { predicted: 'Mutation', confidence: 0.852, correct: true },
      tp53: { predicted: 'Mutation', confidence: 0.891, correct: true },
    },
    multimodalScore: 0.886,
    bayesian: { mean: 0.878, lower95: 0.801, upper95: 0.941, entropy: 0.542 },
    shapFeatures: [
      { feature: 'Keratin Pearl Density', importance: 0.312, direction: 'positive', interpretation: 'Keratin pearl formation is the strongest indicator of squamous histology' },
      { feature: 'Intercellular Bridging', importance: 0.201, direction: 'positive', interpretation: 'Desmoplastic connections strongly support squamous diagnosis' },
      { feature: 'Cytoplasmic Eosinophilia', importance: 0.173, direction: 'positive', interpretation: 'Pink, keratinized cytoplasm is typical of squamous cells' },
      { feature: 'Dyskeratosis Degree', importance: 0.104, direction: 'positive', interpretation: 'Individual cell keratinization supports squamous phenotype' },
      { feature: 'TP53 Pathway Activation', importance: 0.067, direction: 'positive', interpretation: 'TP53 mutation signature aligns with squamous cell carcinoma genomic profile' },
      { feature: 'Glandular Formation', importance: -0.089, direction: 'negative', interpretation: 'Absence of glandular structures pushes toward squamous classification' },
      { feature: 'Mucin Staining', importance: -0.076, direction: 'negative', interpretation: 'Lack of mucin argues against adenocarcinoma' },
    ],
    gradcamDescription: 'High activation (80-91%) in keratinized nests with intercellular bridging, keratin pearl formation regions. Moderate activation (55-70%) in areas of single-cell keratinization and dyskeratosis. Low activation (<20%) in lymphocyte-rich zones and smooth muscle invasion.',
    gradcamRegions: [
      { region: 'Keratin Pearl Formations', intensity: 0.89, feature: 'Whorled keratin deposition, onion-skin appearance', significance: 'Highly specific for squamous cell carcinoma' },
      { region: 'Intercellular Bridging', intensity: 0.84, feature: 'Prominent desmosomes, cellular interconnections', significance: 'Pathognomonic for squamous differentiation' },
      { region: 'Cytoplasmic Eosinophilia', intensity: 0.67, feature: 'Abundant pink cytoplasm, keratinized cells', significance: 'Indicates mature squamous differentiation' },
    ],
    attentionSummary: { totalTokens: 256, attended: 31, entropy: 1.67, interpretation: 'Higher entropy reflects distributed features of squamous histology (keratin pearls scattered throughout, intercellular bridging more diffuse)' },
    counterfactuals: [
      { change: 'Replace keratinized regions with cuboidal epithelium and mucin', result: 'Prediction flips to Adenocarcinoma with 82% confidence', interpretation: 'Keratin pearl formation is the single most discriminative feature' },
      { change: 'Remove intercellular bridging (loss of desmosomes)', result: 'Prediction drops to NSCLC-NOS with 71% confidence', interpretation: 'Desmosomal connections are critical for squamous identity' },
      { change: 'Increase lymphocyte infiltration, reduce keratin density by 50%', result: 'Confidence drops to 74% (still squamous, but weaker)', interpretation: 'Immune infiltration slightly dilutes histological clarity' },
    ],
    clinicalNarrative: 'This 72-year-old male with active smoking history presents with a stage IIIA squamous cell carcinoma of the lung. The specimen shows classic keratinized nest architecture with prominent keratin pearl formation, intercellular bridging, and areas of single-cell keratinization (dyskeratosis), consistent with well-differentiated squamous cell carcinoma. AI analysis achieves 89.1% confidence in squamous classification, with keratin pearl density (31% importance) and intercellular bridging (20% importance) as the primary diagnostic features. Molecular testing reveals KRAS G12C mutation, which aligns with known enrichment patterns in squamous cell lung cancers. The transcriptomic profile shows elevated MAPK and inflammatory pathway activation. All three modalities converge on a consistent diagnosis with high diagnostic confidence.',
    decisionPath: 'Keratinized nest architecture + intercellular bridging -> squamous cell carcinoma; KRAS pathway elevated in transcriptomic analysis consistent with molecular prediction',
    molecularDetails: { egfrMutation: null, egfrVAF: null, stk11Mutation: 'p.Q100*', tp53Mutation: 'p.R175H', tp53VAF: 51.2 },
  },
  {
    caseId: 'LUNGEX-0003',
    patientSummary: '55F adenocarcinoma IA, EGFR L858R, never smoker',
    age: 55,
    sex: 'Female',
    histologyType: 'Adenocarcinoma',
    stage: 'IA',
    smokingStatus: 'Never smoker',
    histologyPrediction: {
      predictedType: 'Adenocarcinoma',
      confidence: 0.934,
      top3: [
        { className: 'Adenocarcinoma', probability: 0.934 },
        { className: 'NSCLC-NOS', probability: 0.052 },
        { className: 'Squamous', probability: 0.014 },
      ],
      correct: true,
    },
    gradePrediction: {
      predictedGrade: 'G1',
      confidence: 0.915,
      distribution: { G1: 0.915, G2: 0.072, G3: 0.013 },
      correct: true,
    },
    molecularPrediction: {
      egfr: { predicted: 'Mutation', confidence: 0.937, correct: true },
      stk11: { predicted: 'Wildtype', confidence: 0.912, correct: true },
      tp53: { predicted: 'Wildtype', confidence: 0.876, correct: true },
    },
    multimodalScore: 0.925,
    bayesian: { mean: 0.925, lower95: 0.862, upper95: 0.975, entropy: 0.198 },
    shapFeatures: [
      { feature: 'Glandular Differentiation', importance: 0.298, direction: 'positive', interpretation: 'Uniform glandular structures strongly indicate well-differentiated adenocarcinoma' },
      { feature: 'Mucin Production', importance: 0.267, direction: 'positive', interpretation: 'Abundant mucin production confirms adenocarcinoma' },
      { feature: 'Cuboidal Cell Morphology', importance: 0.198, direction: 'positive', interpretation: 'Uniform nuclei support G1 grading' },
      { feature: 'EGFR Pathway Signature', importance: 0.145, direction: 'positive', interpretation: 'Transcriptomic EGFR activation signature aligns with molecular result' },
      { feature: 'Mitotic Rate', importance: -0.082, direction: 'negative', interpretation: 'Low mitotic rate (1 per 10 hpf) supports low-grade classification' },
    ],
    gradcamDescription: 'High activation (76-89%) in well-formed small glandular structures with cuboidal lining, minimal nuclear pleomorphism. Moderate activation (62-74%) in areas of mucinous differentiation. Very low activation in inflammatory cell zones (<8%). Pattern shows model recognizes well-differentiated adenocarcinoma morphology.',
    gradcamRegions: [
      { region: 'Small Acinar Structures', intensity: 0.89, feature: 'Uniform epithelial lining with cuboidal cells', significance: 'Well-differentiated adenocarcinoma pattern' },
      { region: 'Mucinous Differentiation', intensity: 0.74, feature: 'Intracellular and extracellular mucin', significance: 'Confirms adenocarcinoma subtype' },
      { region: 'Sharp Demarcation Zone', intensity: 0.62, feature: 'Clear border with normal lung parenchyma', significance: 'Supports early-stage, well-circumscribed tumor' },
    ],
    attentionSummary: { totalTokens: 256, attended: 15, entropy: 0.82, interpretation: 'Very low entropy indicates highly focused attention on well-defined glandular structures, consistent with clear diagnostic morphology' },
    counterfactuals: [
      { change: 'Increase nuclear pleomorphism to moderate degree', result: 'Confidence drops from 93.4% to ~81% (reclassified G2)', interpretation: 'Nuclear uniformity is key to G1 grading' },
      { change: 'Remove mucin production entirely', result: 'Diagnosis might shift to NSCLC-NOS with 65% confidence', interpretation: 'Mucin is a critical differentiator for adenocarcinoma' },
      { change: 'Add areas of squamous metaplasia', result: 'Confidence drops to 78%, adenosquamous considered', interpretation: 'Mixed morphology creates diagnostic ambiguity' },
    ],
    clinicalNarrative: 'Early-stage adenocarcinoma (IA) in a never-smoking 55-year-old female. Well-differentiated morphology with abundant mucin production and uniform small glandular architecture indicates G1 grade. This patient harbors an EGFR L858R mutation, consistent with adenocarcinomas arising in never-smokers. The transcriptomic profile shows EGFR pathway activation signature. AI model confidently identifies adenocarcinoma (93.4%) with appropriate grade assignment (G1 at 91.5% confidence) and correctly predicts EGFR positivity (93.7% confidence). This case exemplifies how multimodal analysis can integrate histological well-differentiation pattern with molecular driver status to support personalized treatment planning.',
    decisionPath: 'Well-differentiated adenocarcinoma pattern with mucin production; strong EGFR signature in transcriptomics',
    molecularDetails: { egfrMutation: 'L858R', egfrVAF: 48.2, stk11Mutation: null, tp53Mutation: null, tp53VAF: null },
  },
];

// ── Hotspot definitions per case for GradCAM ─────────────────
interface HotSpot {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  intensity: number;
}

const CASE_HOTSPOTS: HotSpot[][] = [
  // LUNGEX-0001: Adenocarcinoma - pleural invasion, glands, nuclear zones
  [
    { cx: 0.70, cy: 0.22, rx: 0.18, ry: 0.20, intensity: 0.85 },
    { cx: 0.40, cy: 0.55, rx: 0.16, ry: 0.18, intensity: 0.78 },
    { cx: 0.25, cy: 0.35, rx: 0.14, ry: 0.14, intensity: 0.72 },
    { cx: 0.60, cy: 0.70, rx: 0.10, ry: 0.12, intensity: 0.55 },
  ],
  // LUNGEX-0002: Squamous - keratinized nests, bridging, eosinophilia
  [
    { cx: 0.50, cy: 0.45, rx: 0.22, ry: 0.20, intensity: 0.89 },
    { cx: 0.30, cy: 0.30, rx: 0.16, ry: 0.14, intensity: 0.84 },
    { cx: 0.72, cy: 0.65, rx: 0.18, ry: 0.16, intensity: 0.67 },
    { cx: 0.20, cy: 0.70, rx: 0.12, ry: 0.10, intensity: 0.55 },
  ],
  // LUNGEX-0003: Well-differentiated adeno - small acini, mucin
  [
    { cx: 0.35, cy: 0.40, rx: 0.20, ry: 0.22, intensity: 0.89 },
    { cx: 0.65, cy: 0.30, rx: 0.16, ry: 0.16, intensity: 0.74 },
    { cx: 0.50, cy: 0.70, rx: 0.14, ry: 0.12, intensity: 0.62 },
    { cx: 0.80, cy: 0.55, rx: 0.10, ry: 0.12, intensity: 0.50 },
  ],
];

// ── Per-modality performance data ────────────────────────────
const MODALITY_DATA = [
  { name: 'Histology Only', accuracy: 84.5, color: '#1E40AF' },
  { name: 'Molecular Only', accuracy: 78.2, color: '#F59E0B' },
  { name: 'Transcriptomic', accuracy: 76.8, color: '#7C3AED' },
  { name: 'Multimodal', accuracy: 87.2, color: '#16A34A' },
];

// ── Heatmap color interpolation ──────────────────────────────
function heatColor(value: number): [number, number, number] {
  const stops: [number, number, number, number][] = [
    [0.0, 219, 234, 254],  // light blue (#DBEAFE)
    [0.25, 59, 130, 246],  // medium blue (#3B82F6)
    [0.5, 245, 158, 11],   // yellow (#F59E0B)
    [0.75, 249, 115, 22],  // orange (#F97316)
    [1.0, 220, 38, 38],    // red (#DC2626)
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
  return [231, 76, 60];
}

// ── Component ────────────────────────────────────────────────
const M3_AIPrediction: React.FC = () => {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [hitlStatus, setHitlStatus] = useState<string>('Awaiting Review');
  const [pathologistNotes, setPathologistNotes] = useState('');
  const [activeXaiTab, setActiveXaiTab] = useState<'shap' | 'attention' | 'counterfactual' | 'narrative'>('shap');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const caseData = CASES[selectedCaseIdx];

  // ── Canvas drawing ─────────────────────────────────────────
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Clear
    ctx.fillStyle = COLORS.surface;
    ctx.fillRect(0, 0, W, H);

    // Seed deterministic random
    const seed = selectedCaseIdx * 1000 + 42;
    const rng = (i: number) => {
      const x = Math.sin(seed + i * 9301 + 49297) * 49297;
      return x - Math.floor(x);
    };

    // Background stroma - pinkish for H&E
    ctx.fillStyle = '#F3E8FF';
    ctx.fillRect(0, 0, W, H);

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

    // Draw cell nuclei clusters
    for (let i = 0; i < 200; i++) {
      const cx = rng(i * 3 + 500) * W;
      const cy = rng(i * 3 + 501) * H;
      const r = 2 + rng(i * 3 + 502) * 5;
      const hue = 280 + rng(i + 700) * 40;
      const lightness = 25 + rng(i + 800) * 25;
      ctx.fillStyle = `hsl(${hue}, 60%, ${lightness}%)`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * (0.7 + rng(i + 900) * 0.6), rng(i + 1000) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw glandular lumens
    for (let i = 0; i < 25; i++) {
      const cx = rng(i * 2 + 300) * W;
      const cy = rng(i * 2 + 301) * H;
      const r = 8 + rng(i + 400) * 18;
      ctx.fillStyle = `rgba(240, 200, 220, ${0.4 + rng(i + 450) * 0.4})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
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

    // GradCAM++ heatmap overlay
    if (showHeatmap) {
      const hotspots = CASE_HOTSPOTS[selectedCaseIdx] || CASE_HOTSPOTS[0];
      const heatCanvas = document.createElement('canvas');
      heatCanvas.width = W;
      heatCanvas.height = H;
      const hCtx = heatCanvas.getContext('2d')!;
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
              heat += hs.intensity * Math.exp(-dist2 * 1.2);
            }
          }
          heat = Math.min(1, heat);
          if (heat > 0.05) {
            const [r, g, b] = heatColor(heat);
            const idx = (py * W + px) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = Math.floor(heat * 160);
          }
        }
      }
      hCtx.putImageData(imageData, 0, 0);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(heatCanvas, 0, 0);
      ctx.globalAlpha = 1.0;
    }

    // Border
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, W, H);

    // Label
    ctx.fillStyle = 'rgba(15, 23, 36, 0.8)';
    ctx.fillRect(8, 8, 260, 28);
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`GradCAM++ Activation Map - ${caseData.caseId}`, 16, 27);
  }, [selectedCaseIdx, showHeatmap, caseData.caseId]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => {
    setHitlStatus('Awaiting Review');
    setPathologistNotes('');
    setActiveXaiTab('shap');
  }, [selectedCaseIdx]);

  // ── Helper: Confidence bar ─────────────────────────────────
  const ConfidenceBar = ({ value, label, color, maxWidth = '100%' }: { value: number; label: string; color: string; maxWidth?: string }) => (
    <div className="mb-1.5" style={{ maxWidth }}>
      <div className="flex justify-between text-xs mb-0.5">
        <span style={{ color: COLORS.textMuted }}>{label}</span>
        <span style={{ color: COLORS.text }} className="font-mono">{(value * 100).toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value * 100}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );

  // ── Molecular prediction row ───────────────────────────────
  const MolecularRow = ({ name, predicted, confidence, correct }: { name: string; predicted: string; confidence: number; correct: boolean }) => (
    <div className="flex items-center justify-between py-1.5 border-b" style={{ borderColor: COLORS.border }}>
      <div className="flex items-center gap-2">
        <Dna size={14} style={{ color: COLORS.accent }} />
        <span className="text-sm font-medium" style={{ color: COLORS.text }}>{name}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono px-2 py-0.5 rounded" style={{
          backgroundColor: predicted === 'Mutation' || predicted === 'Positive' ? 'rgba(14, 165, 233, 0.1)' : 'rgba(139, 163, 191, 0.1)',
          color: predicted === 'Mutation' || predicted === 'Positive' ? COLORS.accent : COLORS.textMuted,
        }}>
          {predicted}
        </span>
        <span className="text-xs font-mono" style={{ color: COLORS.textMuted }}>{(confidence * 100).toFixed(1)}%</span>
        {correct ? (
          <CheckCircle2 size={14} style={{ color: COLORS.success }} />
        ) : (
          <XCircle size={14} style={{ color: COLORS.error }} />
        )}
      </div>
    </div>
  );

  // ── SHAP bar chart data ────────────────────────────────────
  const shapData = caseData.shapFeatures.slice(0, 8).map(f => ({
    name: f.feature,
    value: f.importance,
    fill: f.importance >= 0 ? COLORS.primary : COLORS.error,
  }));

  // ── Color Scale Legend ─────────────────────────────────────
  const ColorScaleLegend = () => (
    <div className="flex items-center gap-2 mt-2">
      <span className="text-xs" style={{ color: COLORS.textDim }}>Low</span>
      <div className="flex h-2.5 flex-1 rounded overflow-hidden">
        {Array.from({ length: 40 }, (_, i) => {
          const [r, g, b] = heatColor(i / 39);
          return <div key={i} className="flex-1" style={{ backgroundColor: `rgb(${r},${g},${b})` }} />;
        })}
      </div>
      <span className="text-xs" style={{ color: COLORS.textDim }}>High</span>
    </div>
  );

  // ── Step header component ──────────────────────────────────
  const StepHeader = ({ step, title, icon: Icon }: { step: number; title: string; icon: React.ElementType }) => (
    <div className="flex items-center gap-2 mb-3">
      <div className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold" style={{ backgroundColor: COLORS.primary, color: COLORS.accent }}>
        {step}
      </div>
      <Icon size={16} style={{ color: COLORS.accent }} />
      <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>{title}</h3>
    </div>
  );

  return (
    <div className="min-h-screen p-4 space-y-4" style={{ backgroundColor: COLORS.bg, color: COLORS.text }}>
      {/* ── Step 1: Case Selection ── */}
      <div className="rounded-xl p-4 border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <StepHeader step={1} title="Case Selection" icon={FlaskConical} />
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium" style={{ color: COLORS.textMuted }}>Patient Case:</label>
            <div className="relative">
              <select
                className="appearance-none rounded-lg px-4 py-2.5 pr-10 text-sm font-mono focus:outline-none focus:ring-2 cursor-pointer"
                style={{
                  backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  borderColor: COLORS.borderLight,
                  color: COLORS.text,
                  border: `1px solid ${COLORS.borderLight}`,
                }}
                value={selectedCaseIdx}
                onChange={(e) => setSelectedCaseIdx(Number(e.target.value))}
              >
                {CASES.map((c, i) => (
                  <option key={c.caseId} value={i}>
                    {c.caseId} - {c.histologyType}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: COLORS.textMuted }} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>ID:</span>
              <span className="font-mono font-semibold" style={{ color: COLORS.accent }}>{caseData.caseId}</span>
            </div>
            <div className="h-4 w-px" style={{ backgroundColor: COLORS.border }} />
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>Age:</span>
              <span style={{ color: COLORS.text }}>{caseData.age}</span>
            </div>
            <div className="h-4 w-px" style={{ backgroundColor: COLORS.border }} />
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>Sex:</span>
              <span style={{ color: COLORS.text }}>{caseData.sex}</span>
            </div>
            <div className="h-4 w-px" style={{ backgroundColor: COLORS.border }} />
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>Histology:</span>
              <span className="font-semibold" style={{ color: COLORS.accent }}>{caseData.histologyType}</span>
            </div>
            <div className="h-4 w-px" style={{ backgroundColor: COLORS.border }} />
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>Stage:</span>
              <span className="font-bold px-2 py-0.5 rounded text-xs" style={{ backgroundColor: 'rgba(14, 165, 233, 0.1)', color: COLORS.accent }}>{caseData.stage}</span>
            </div>
            <div className="h-4 w-px" style={{ backgroundColor: COLORS.border }} />
            <div className="flex items-center gap-1.5">
              <span style={{ color: COLORS.textDim }}>Smoking:</span>
              <span style={{ color: COLORS.text }}>{caseData.smokingStatus}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main 3-column layout ── */}
      <div className="grid grid-cols-12 gap-4">

        {/* ── LEFT: Step 2 - Prediction Results ── */}
        <div className="col-span-3 space-y-4">
          <div className="rounded-xl p-4 border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <StepHeader step={2} title="Prediction Results" icon={Brain} />

            {/* Histology Prediction */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Microscope size={14} style={{ color: COLORS.primary }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>Histology</span>
                {caseData.histologyPrediction.correct && (
                  <CheckCircle2 size={12} style={{ color: COLORS.success }} />
                )}
              </div>
              <div className="px-3 py-2 rounded-lg mb-2" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: COLORS.accent }}>{caseData.histologyPrediction.predictedType}</span>
                  <span className="text-sm font-mono font-bold" style={{ color: COLORS.accent }}>
                    {(caseData.histologyPrediction.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              {caseData.histologyPrediction.top3.map((cls, i) => (
                <ConfidenceBar
                  key={cls.className}
                  value={cls.probability}
                  label={cls.className}
                  color={i === 0 ? COLORS.primary : i === 1 ? '#2563EB' : '#60A5FA'}
                />
              ))}
            </div>

            {/* Grade Prediction */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Layers size={14} style={{ color: COLORS.primary }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>Grade</span>
                {caseData.gradePrediction.correct && (
                  <CheckCircle2 size={12} style={{ color: COLORS.success }} />
                )}
              </div>
              <div className="px-3 py-2 rounded-lg mb-2" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <span className="text-sm font-bold" style={{ color: COLORS.text }}>
                  {caseData.gradePrediction.predictedGrade}
                </span>
                <span className="text-xs ml-2" style={{ color: COLORS.textMuted }}>
                  ({(caseData.gradePrediction.confidence * 100).toFixed(1)}% confidence)
                </span>
              </div>
              <div className="flex gap-1">
                {(['G1', 'G2', 'G3'] as const).map(grade => {
                  const val = caseData.gradePrediction.distribution[grade];
                  const isActive = grade === caseData.gradePrediction.predictedGrade;
                  return (
                    <div key={grade} className="flex-1 text-center">
                      <div className="text-xs font-mono mb-1" style={{ color: isActive ? COLORS.accent : COLORS.textDim }}>
                        {(val * 100).toFixed(1)}%
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${val * 100}%`, backgroundColor: isActive ? COLORS.accent : COLORS.textDim }}
                        />
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: isActive ? COLORS.text : COLORS.textDim }}>{grade}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Molecular Predictions */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Dna size={14} style={{ color: COLORS.primary }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>Molecular</span>
              </div>
              <MolecularRow name="EGFR" predicted={caseData.molecularPrediction.egfr.predicted} confidence={caseData.molecularPrediction.egfr.confidence} correct={caseData.molecularPrediction.egfr.correct} />
              <MolecularRow name="STK11" predicted={caseData.molecularPrediction.stk11.predicted} confidence={caseData.molecularPrediction.stk11.confidence} correct={caseData.molecularPrediction.stk11.correct} />
              <MolecularRow name="TP53" predicted={caseData.molecularPrediction.tp53.predicted} confidence={caseData.molecularPrediction.tp53.confidence} correct={caseData.molecularPrediction.tp53.correct} />
            </div>

            {/* Molecular details */}
            {(caseData.molecularDetails.egfrMutation || caseData.molecularDetails.stk11Mutation || caseData.molecularDetails.tp53Mutation) && (
              <div className="mb-4 p-2 rounded-lg text-xs" style={{ backgroundColor: 'rgba(30, 64, 175, 0.08)', border: `1px solid ${COLORS.border}` }}>
                <div className="font-semibold mb-1" style={{ color: COLORS.textMuted }}>Confirmed Molecular Results (NGS):</div>
                {caseData.molecularDetails.egfrMutation && (
                  <div style={{ color: COLORS.text }}>EGFR: {caseData.molecularDetails.egfrMutation} (VAF {caseData.molecularDetails.egfrVAF}%)</div>
                )}
                {caseData.molecularDetails.stk11Mutation && (
                  <div style={{ color: COLORS.text }}>STK11: {caseData.molecularDetails.stk11Mutation}</div>
                )}
                {caseData.molecularDetails.tp53Mutation && (
                  <div style={{ color: COLORS.text }}>TP53: {caseData.molecularDetails.tp53Mutation} (VAF {caseData.molecularDetails.tp53VAF}%)</div>
                )}
              </div>
            )}

            {/* Multimodal Integration Score */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: `1px solid ${COLORS.border}` }}>
              <div className="flex items-center gap-2 mb-1">
                <Activity size={14} style={{ color: COLORS.accent }} />
                <span className="text-xs font-semibold" style={{ color: COLORS.textMuted }}>Multimodal Integration</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono" style={{ color: COLORS.accent }}>
                  {(caseData.multimodalScore * 100).toFixed(1)}%
                </span>
              </div>
              <div className="text-xs mt-1" style={{ color: COLORS.textDim }}>
                Bayesian 95% CI: [{(caseData.bayesian.lower95 * 100).toFixed(1)}% - {(caseData.bayesian.upper95 * 100).toFixed(1)}%]
              </div>
              <div className="text-xs" style={{ color: COLORS.textDim }}>
                Predictive Entropy: {caseData.bayesian.entropy.toFixed(3)}
              </div>
            </div>
          </div>
        </div>

        {/* ── CENTER: Step 3 - GradCAM++ Visualization ── */}
        <div className="col-span-5 space-y-4">
          <div className="rounded-xl p-4 border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center justify-between mb-3">
              <StepHeader step={3} title="GradCAM++ Tissue Visualization" icon={Eye} />
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs" style={{ color: COLORS.textMuted }}>Heatmap</span>
                <div
                  className="relative w-9 h-5 rounded-full transition-colors cursor-pointer"
                  style={{ backgroundColor: showHeatmap ? COLORS.primary : COLORS.surfaceLight }}
                  onClick={() => setShowHeatmap(!showHeatmap)}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
                    style={{
                      backgroundColor: showHeatmap ? COLORS.accent : COLORS.textDim,
                      transform: showHeatmap ? 'translateX(18px)' : 'translateX(2px)',
                    }}
                  />
                </div>
              </label>
            </div>

            <canvas
              ref={canvasRef}
              width={520}
              height={380}
              className="w-full rounded-lg"
              style={{ imageRendering: 'auto' }}
            />
            <ColorScaleLegend />

            {/* GradCAM Description */}
            <div className="mt-3 p-3 rounded-lg text-xs leading-relaxed" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', color: COLORS.textMuted }}>
              <div className="flex items-center gap-1 mb-1">
                <Info size={12} style={{ color: COLORS.accent }} />
                <span className="font-semibold" style={{ color: COLORS.text }}>Activation Analysis</span>
              </div>
              {caseData.gradcamDescription}
            </div>

            {/* Region Activation Table */}
            <div className="mt-3">
              <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: COLORS.textMuted }}>
                Anatomical Region Activations
              </div>
              {caseData.gradcamRegions.map((region, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b" style={{ borderColor: COLORS.border }}>
                  <div className="w-10 text-center">
                    <div className="text-sm font-mono font-bold" style={{ color: region.intensity > 0.8 ? COLORS.accent : region.intensity > 0.6 ? '#F2994A' : COLORS.textMuted }}>
                      {(region.intensity * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-semibold" style={{ color: COLORS.text }}>{region.region}</div>
                    <div className="text-xs" style={{ color: COLORS.textDim }}>{region.feature}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Step 4 - Explainability Panel ── */}
        <div className="col-span-4 space-y-4">
          <div className="rounded-xl p-4 border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <StepHeader step={4} title="Explainability (XAI)" icon={Sparkles} />

            {/* Tabs */}
            <div className="flex gap-1 mb-3 p-1 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              {[
                { key: 'shap' as const, label: 'SHAP', icon: BarChart3 },
                { key: 'attention' as const, label: 'Attention', icon: Eye },
                { key: 'counterfactual' as const, label: 'What-If', icon: AlertTriangle },
                { key: 'narrative' as const, label: 'Narrative', icon: FileText },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveXaiTab(tab.key)}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded text-xs font-medium transition-all"
                  style={{
                    backgroundColor: activeXaiTab === tab.key ? COLORS.primary : 'transparent',
                    color: activeXaiTab === tab.key ? COLORS.accent : COLORS.textMuted,
                  }}
                >
                  <tab.icon size={12} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[320px]">
              {/* SHAP Feature Importance */}
              {activeXaiTab === 'shap' && (
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: COLORS.textMuted }}>
                    SHAP Feature Importance (TreeExplainer)
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={shapData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fill: COLORS.textDim, fontSize: 10 }}
                        domain={[-0.1, 0.35]}
                        tickFormatter={(v: number) => v.toFixed(2)}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fill: COLORS.textMuted, fontSize: 9 }}
                        width={120}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 11 }}
                        labelStyle={{ color: COLORS.text }}
                        formatter={(value: unknown) => [Number(value).toFixed(3), 'SHAP Value']}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {shapData.map((entry, i) => (
                          <Cell key={i} fill={entry.value >= 0 ? COLORS.primary : COLORS.error} fillOpacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  {/* Feature interpretations */}
                  <div className="mt-2 space-y-1 max-h-[160px] overflow-y-auto pr-1">
                    {caseData.shapFeatures.slice(0, 5).map((f, i) => (
                      <div key={i} className="text-xs p-2 rounded" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                        <span className="font-semibold" style={{ color: COLORS.text }}>{f.feature}:</span>{' '}
                        <span style={{ color: COLORS.textMuted }}>{f.interpretation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Attention Map Summary */}
              {activeXaiTab === 'attention' && (
                <div>
                  <div className="text-xs font-semibold mb-3" style={{ color: COLORS.textMuted }}>
                    Vision Transformer Attention Analysis
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-3 rounded-lg text-center" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                      <div className="text-2xl font-bold font-mono" style={{ color: COLORS.accent }}>
                        {caseData.attentionSummary.attended}
                      </div>
                      <div className="text-xs" style={{ color: COLORS.textDim }}>
                        of {caseData.attentionSummary.totalTokens} tokens attended
                      </div>
                    </div>
                    <div className="p-3 rounded-lg text-center" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                      <div className="text-2xl font-bold font-mono" style={{ color: COLORS.primary }}>
                        {caseData.attentionSummary.entropy.toFixed(2)}
                      </div>
                      <div className="text-xs" style={{ color: COLORS.textDim }}>
                        Attention Entropy
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg text-xs leading-relaxed" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', color: COLORS.textMuted }}>
                    <div className="font-semibold mb-1" style={{ color: COLORS.text }}>Interpretation</div>
                    {caseData.attentionSummary.interpretation}
                  </div>
                  <div className="mt-3 p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: COLORS.text }}>Attention Distribution</div>
                    <div className="flex items-end gap-0.5 h-16">
                      {Array.from({ length: 20 }, (_, i) => {
                        const isAttended = i < Math.ceil(caseData.attentionSummary.attended / caseData.attentionSummary.totalTokens * 20);
                        const height = isAttended ? 40 + Math.random() * 60 : 5 + Math.random() * 15;
                        return (
                          <div
                            key={i}
                            className="flex-1 rounded-t"
                            style={{
                              height: `${height}%`,
                              backgroundColor: isAttended ? COLORS.accent : COLORS.surfaceLight,
                              border: `1px solid ${isAttended ? COLORS.accent : COLORS.border}`,
                              opacity: isAttended ? 0.8 : 0.3,
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-xs mt-1" style={{ color: COLORS.textDim }}>
                      <span>Token Index 0</span>
                      <span>256</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Counterfactual Scenarios */}
              {activeXaiTab === 'counterfactual' && (
                <div>
                  <div className="text-xs font-semibold mb-3" style={{ color: COLORS.textMuted }}>
                    Counterfactual Scenarios ("What would change if...")
                  </div>
                  <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                    {caseData.counterfactuals.map((cf, i) => (
                      <div key={i} className="p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: `1px solid ${COLORS.border}` }}>
                        <div className="flex items-start gap-2 mb-2">
                          <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" style={{ color: COLORS.warning }} />
                          <div className="text-xs font-semibold" style={{ color: COLORS.text }}>
                            If: {cf.change}
                          </div>
                        </div>
                        <div className="text-xs pl-6 mb-1" style={{ color: COLORS.accent }}>
                          Then: {cf.result}
                        </div>
                        <div className="text-xs pl-6" style={{ color: COLORS.textDim }}>
                          {cf.interpretation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clinical Narrative */}
              {activeXaiTab === 'narrative' && (
                <div>
                  <div className="text-xs font-semibold mb-3" style={{ color: COLORS.textMuted }}>
                    Clinical Narrative (AI-Generated Summary)
                  </div>
                  <div className="p-4 rounded-lg text-xs leading-relaxed" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: `1px solid ${COLORS.border}` }}>
                    <div className="flex items-start gap-3">
                      <div className="w-1 min-h-[100px] rounded-full flex-shrink-0" style={{ backgroundColor: COLORS.accent }} />
                      <p style={{ color: COLORS.textMuted }}>
                        {caseData.clinicalNarrative}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <div className="text-xs font-semibold mb-1" style={{ color: COLORS.text }}>
                      <MessageSquareText size={12} className="inline mr-1" style={{ color: COLORS.accent }} />
                      Decision Path
                    </div>
                    <p className="text-xs italic" style={{ color: COLORS.textMuted }}>
                      {caseData.decisionPath}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom row: HITL + Calibration + Modality Comparison ── */}
      <div className="grid grid-cols-12 gap-4">

        {/* Step 5: Human-in-the-Loop */}
        <div className="col-span-4">
          <div className="rounded-xl p-4 border h-full" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <StepHeader step={5} title="Human-in-the-Loop Review" icon={UserCheck} />

            {/* Status */}
            <div className="flex items-center gap-2 mb-3 p-2 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor:
                    hitlStatus === 'Confirmed' ? COLORS.success :
                    hitlStatus === 'Rejected' ? COLORS.error :
                    hitlStatus === 'Flagged for Review' ? COLORS.warning :
                    COLORS.textDim,
                  boxShadow: hitlStatus === 'Awaiting Review' ? `0 0 6px ${COLORS.textDim}` : 'none',
                }}
              />
              <span className="text-sm font-medium" style={{ color: COLORS.text }}>{hitlStatus}</span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => setHitlStatus('Confirmed')}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:brightness-110"
                style={{
                  backgroundColor: hitlStatus === 'Confirmed' ? COLORS.success : 'rgba(22, 163, 74, 0.1)',
                  color: hitlStatus === 'Confirmed' ? '#fff' : COLORS.success,
                  border: `1px solid ${hitlStatus === 'Confirmed' ? COLORS.success : 'rgba(22, 163, 74, 0.2)'}`,
                }}
              >
                <CheckCircle2 size={14} />
                Confirm
              </button>
              <button
                onClick={() => setHitlStatus('Rejected')}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:brightness-110"
                style={{
                  backgroundColor: hitlStatus === 'Rejected' ? COLORS.error : 'rgba(220, 38, 38, 0.1)',
                  color: hitlStatus === 'Rejected' ? '#fff' : COLORS.error,
                  border: `1px solid ${hitlStatus === 'Rejected' ? COLORS.error : 'rgba(220, 38, 38, 0.2)'}`,
                }}
              >
                <XCircle size={14} />
                Reject
              </button>
              <button
                onClick={() => setHitlStatus('Flagged for Review')}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:brightness-110"
                style={{
                  backgroundColor: hitlStatus === 'Flagged for Review' ? COLORS.warning : 'rgba(245, 158, 11, 0.1)',
                  color: hitlStatus === 'Flagged for Review' ? '#fff' : COLORS.warning,
                  border: `1px solid ${hitlStatus === 'Flagged for Review' ? COLORS.warning : 'rgba(245, 158, 11, 0.2)'}`,
                }}
              >
                <Flag size={14} />
                Flag
              </button>
            </div>

            {/* Notes */}
            <div className="mb-3">
              <label className="text-xs font-semibold block mb-1" style={{ color: COLORS.textMuted }}>Pathologist Notes</label>
              <textarea
                className="w-full rounded-lg px-3 py-2 text-sm placeholder-opacity-50 focus:outline-none focus:ring-2 resize-none"
                style={{
                  backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  border: `1px solid ${COLORS.borderLight}`,
                  color: COLORS.text,
                  // focus ring handled by className
                }}
                rows={3}
                placeholder="Enter pathologist observations, corrections, or additional notes..."
                value={pathologistNotes}
                onChange={(e) => setPathologistNotes(e.target.value)}
              />
            </div>

            {/* Decision Path */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div className="text-xs font-semibold mb-1" style={{ color: COLORS.textMuted }}>AI Decision Path</div>
              <p className="text-xs italic" style={{ color: COLORS.textDim }}>{caseData.decisionPath}</p>
            </div>
          </div>
        </div>

        {/* Confidence Calibration */}
        <div className="col-span-4">
          <div className="rounded-xl p-4 border h-full" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={16} style={{ color: COLORS.accent }} />
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>
                Confidence Calibration
              </h3>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="p-2 rounded-lg text-center" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div className="text-lg font-bold font-mono" style={{ color: COLORS.accent }}>0.089</div>
                <div className="text-xs" style={{ color: COLORS.textDim }}>Brier Score</div>
              </div>
              <div className="p-2 rounded-lg text-center" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div className="text-lg font-bold font-mono" style={{ color: COLORS.success }}>0.042</div>
                <div className="text-xs" style={{ color: COLORS.textDim }}>ECE</div>
              </div>
              <div className="p-2 rounded-lg text-center" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div className="text-lg font-bold font-mono" style={{ color: COLORS.warning }}>0.126</div>
                <div className="text-xs" style={{ color: COLORS.textDim }}>Max CE</div>
              </div>
            </div>

            {/* Model performance summary */}
            <div className="space-y-1.5 mb-3">
              <ConfidenceBar value={0.872} label="Overall Accuracy" color={COLORS.primary} />
              <ConfidenceBar value={0.918} label="AUC-ROC" color={COLORS.accent} />
              <ConfidenceBar value={0.859} label="F1 Score" color="#3A7CB8" />
              <ConfidenceBar value={0.762} label="Cohen's Kappa" color="#5A9AD8" />
            </div>

            <div className="p-2 rounded-lg text-xs" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', color: COLORS.textDim }}>
              <div className="flex items-center gap-1 mb-1">
                <CheckCircle2 size={10} style={{ color: COLORS.success }} />
                <span className="font-semibold" style={{ color: COLORS.success }}>Well-calibrated</span>
              </div>
              Confidence scores closely match observed accuracy. Model appropriately indicates uncertainty on difficult cases (1.2% high-confidence error rate).
            </div>
          </div>
        </div>

        {/* Per-Modality Comparison */}
        <div className="col-span-4">
          <div className="rounded-xl p-4 border h-full" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Layers size={16} style={{ color: COLORS.accent }} />
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: COLORS.textMuted }}>
                Per-Modality Performance
              </h3>
            </div>

            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={MODALITY_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: COLORS.textMuted, fontSize: 9 }}
                  angle={-15}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  domain={[70, 90]}
                  tick={{ fill: COLORS.textDim, fontSize: 10 }}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 11 }}
                  formatter={(value: unknown) => [`${value}%`, 'Accuracy']}
                />
                <Bar dataKey="accuracy" radius={[4, 4, 0, 0]}>
                  {MODALITY_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {/* Modality details */}
            <div className="space-y-2 mt-2">
              {MODALITY_DATA.map((m, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: m.color }} />
                  <span className="text-xs flex-1" style={{ color: COLORS.textMuted }}>{m.name}</span>
                  <span className="text-xs font-mono font-bold" style={{ color: m.name === 'Multimodal' ? COLORS.accent : COLORS.text }}>
                    {m.accuracy}%
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 p-2 rounded-lg text-xs" style={{ backgroundColor: COLORS.surfaceLight, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', color: COLORS.textDim }}>
              Late fusion strategy yields +2.7% improvement over best single modality. Weights: histology 0.4, molecular 0.3, transcriptomic 0.3.
            </div>
          </div>
        </div>
      </div>

      {/* ── Foundation Model Benchmark (real data from doctoral study) ── */}
      <div className="rounded-xl p-5 border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 size={18} style={{ color: COLORS.primary }} />
          <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: COLORS.primary }}>
            Benchmark Modele Fundationale &mdash; Validare TRL4
          </h3>
        </div>
        <p className="text-xs mb-4" style={{ color: COLORS.textMuted }}>
          108 cazuri adenocarcinom pulmonar (CPTAC) &bull; Validare incrucisata 50-fold &bull; Regresie logistica &bull; Pre-procesare TRIDENT &bull; Patch-uri 256&times;256px la 20&times;
        </p>

        {/* Benchmark table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                <th className="text-left py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>Model</th>
                <th className="text-left py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>Arhitectura</th>
                <th className="text-center py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>AUC EGFR</th>
                <th className="text-center py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>AUC STK11</th>
                <th className="text-center py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>AUC TP53</th>
                <th className="text-center py-2 px-3 font-semibold" style={{ color: COLORS.textMuted }}>Media</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'ResNet50', arch: 'CNN (referinta)', egfr: 0.599, stk11: 0.613, tp53: 0.522, color: COLORS.textDim },
                { name: 'CONCH', arch: 'ViT-B (VL)', egfr: 0.781, stk11: 0.808, tp53: 0.653, color: '#8B5CF6' },
                { name: 'Phikon', arch: 'ViT-B', egfr: 0.755, stk11: 0.806, tp53: 0.662, color: '#06B6D4' },
                { name: 'UNI', arch: 'ViT-L', egfr: 0.789, stk11: 0.878, tp53: 0.768, color: COLORS.success },
                { name: 'H-Optimus 0', arch: 'ViT-G (1.1B param)', egfr: 0.802, stk11: 0.852, tp53: 0.697, color: COLORS.primary },
              ].map((m, i) => {
                const avg = ((m.egfr + m.stk11 + m.tp53) / 3);
                const isBest = m.name === 'UNI';
                return (
                  <tr key={i} style={{
                    borderBottom: `1px solid ${COLORS.border}`,
                    backgroundColor: isBest ? 'rgba(22, 163, 74, 0.06)' : 'transparent',
                  }}>
                    <td className="py-2 px-3 font-semibold" style={{ color: m.color }}>
                      {m.name} {isBest && <span className="ml-1 px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ backgroundColor: '#DCFCE7', color: COLORS.success }}>BEST</span>}
                    </td>
                    <td className="py-2 px-3 font-mono" style={{ color: COLORS.textDim }}>{m.arch}</td>
                    <td className="py-2 px-3 text-center font-mono font-bold" style={{ color: m.egfr >= 0.78 ? COLORS.success : m.egfr >= 0.65 ? COLORS.warning : COLORS.danger }}>
                      {m.egfr.toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold" style={{ color: m.stk11 >= 0.80 ? COLORS.success : m.stk11 >= 0.65 ? COLORS.warning : COLORS.danger }}>
                      {m.stk11.toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold" style={{ color: m.tp53 >= 0.70 ? COLORS.success : m.tp53 >= 0.60 ? COLORS.warning : COLORS.danger }}>
                      {m.tp53.toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold" style={{ color: avg >= 0.75 ? COLORS.success : avg >= 0.65 ? COLORS.warning : COLORS.danger }}>
                      {avg.toFixed(3)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bar chart comparison */}
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={[
                { mutation: 'EGFR', ResNet50: 59.9, CONCH: 78.1, Phikon: 75.5, UNI: 78.9, 'H-Optimus': 80.2 },
                { mutation: 'STK11', ResNet50: 61.3, CONCH: 80.8, Phikon: 80.6, UNI: 87.8, 'H-Optimus': 85.2 },
                { mutation: 'TP53', ResNet50: 52.2, CONCH: 65.3, Phikon: 66.2, UNI: 76.8, 'H-Optimus': 69.7 },
              ]}
              margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="mutation" tick={{ fill: COLORS.textMuted, fontSize: 11, fontWeight: 600 }} />
              <YAxis domain={[40, 100]} tick={{ fill: COLORS.textDim, fontSize: 10 }} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, fontSize: 11 }} formatter={(value: unknown) => [`${value}%`, 'AUC']} />
              <Bar dataKey="ResNet50" fill={COLORS.textDim} radius={[2, 2, 0, 0]} />
              <Bar dataKey="CONCH" fill="#8B5CF6" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Phikon" fill="#06B6D4" radius={[2, 2, 0, 0]} />
              <Bar dataKey="UNI" fill={COLORS.success} radius={[2, 2, 0, 0]} />
              <Bar dataKey="H-Optimus" fill={COLORS.primary} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Methodology notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          <div className="p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, border: `1px solid ${COLORS.border}` }}>
            <div className="flex items-center gap-2 mb-1">
              <FlaskConical size={13} style={{ color: COLORS.accent }} />
              <span className="text-xs font-semibold" style={{ color: COLORS.textMuted }}>Metodologie TRL4</span>
            </div>
            <p className="text-[11px]" style={{ color: COLORS.textSecondary }}>
              Modele fundationale pre-antrenate (auto-supervizat pe mii de WSI) folosite ca extractori de vectori caracteristici.
              Fiecare WSI: segmentare tesut (DeepLabV3) &rarr; parcelare 256&times;256px la 20&times; &rarr; extragere vectori &rarr; medie vectori &rarr; regresie logistica cu 50-fold CV.
            </p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: COLORS.surfaceLight, border: `1px solid ${COLORS.border}` }}>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={13} style={{ color: COLORS.primary }} />
              <span className="text-xs font-semibold" style={{ color: COLORS.textMuted }}>Directie TRL5-6</span>
            </div>
            <p className="text-[11px]" style={{ color: COLORS.textSecondary }}>
              Tranzitie de la media vectorilor la Multiple Instance Learning (MIL) cu mecanism de atentie.
              Antrenament pe cohorte din min. 2 laboratoare (Qualipat). Validare externa pe cohorte independente.
              Model SaaS compatibil LIS/LIMS, PACS, HL7 FHIR R4, EHDS.
            </p>
          </div>
        </div>
      </div>

      {/* ── Footer: Model info ── */}
      <div className="rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.textDim }}>
          <span>Model: <span className="font-mono" style={{ color: COLORS.textMuted }}>LUNGEX-VT-MIL v1.3</span></span>
          <span>|</span>
          <span>Foundation Models: UNI (ViT-L), H-Optimus 0 (ViT-G), CONCH (ViT-B VL), Phikon (ViT-B)</span>
          <span>|</span>
          <span>Validare: <span className="font-mono" style={{ color: COLORS.textMuted }}>108 cazuri CPTAC, 50-fold CV</span></span>
        </div>
        <div className="flex items-center gap-2 text-xs" style={{ color: COLORS.textDim }}>
          <span>XAI: GradCAM++, SHAP TreeExplainer, Attention Visualization</span>
        </div>
      </div>
    </div>
  );
};

export default M3_AIPrediction;
