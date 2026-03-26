// ============================================================
// LUNGEX TRL4 Demo - Synthetic Mock Data
// All data is synthetic. No real patient data is used.
// ============================================================

export interface Patient {
  id: string;
  age: number;
  sex: 'M' | 'F';
  histology: string;
  stage: string;
  status: 'completed' | 'processing' | 'review' | 'pending';
  date: string;
  mutations: MutationPrediction[];
}

export interface MutationPrediction {
  gene: string;
  probability: number;
  confidence: number;
  status: 'Detected' | 'Not Detected' | 'Uncertain';
  color: string;
}

export interface GeneExpression {
  gene: string;
  logFC: number;
  pValue: number;
  adjPValue: number;
  expression: number;
  referenceExpression: number;
  significant: boolean;
  category: 'oncogene' | 'suppressor' | 'target' | 'other';
}

export interface FederatedRound {
  round: number;
  accuracy: number;
  loss: number;
  aucRoc: number;
  sensitivity: number;
  specificity: number;
  participatingCenters: number;
}

export const MUTATION_COLORS: Record<string, string> = {
  EGFR: '#E74C3C',
  KRAS: '#3498DB',
  ALK: '#2ECC71',
  ROS1: '#9B59B6',
  RET: '#F39C12',
  NTRK: '#1ABC9C',
  MET: '#E67E22',
};

export const mockPatients: Patient[] = [
  {
    id: 'LUNGEX-2026-0001',
    age: 62,
    sex: 'M',
    histology: 'Adenocarcinom',
    stage: 'IIIA',
    status: 'completed',
    date: '2026-03-15',
    mutations: [
      { gene: 'EGFR', probability: 0.92, confidence: 0.88, status: 'Detected', color: MUTATION_COLORS.EGFR },
      { gene: 'KRAS', probability: 0.08, confidence: 0.91, status: 'Not Detected', color: MUTATION_COLORS.KRAS },
      { gene: 'ALK', probability: 0.05, confidence: 0.94, status: 'Not Detected', color: MUTATION_COLORS.ALK },
      { gene: 'ROS1', probability: 0.03, confidence: 0.96, status: 'Not Detected', color: MUTATION_COLORS.ROS1 },
      { gene: 'RET', probability: 0.12, confidence: 0.82, status: 'Not Detected', color: MUTATION_COLORS.RET },
      { gene: 'NTRK', probability: 0.02, confidence: 0.97, status: 'Not Detected', color: MUTATION_COLORS.NTRK },
      { gene: 'MET', probability: 0.35, confidence: 0.72, status: 'Uncertain', color: MUTATION_COLORS.MET },
    ],
  },
  {
    id: 'LUNGEX-2026-0002',
    age: 55,
    sex: 'F',
    histology: 'Adenocarcinom',
    stage: 'IIB',
    status: 'completed',
    date: '2026-03-14',
    mutations: [
      { gene: 'EGFR', probability: 0.15, confidence: 0.85, status: 'Not Detected', color: MUTATION_COLORS.EGFR },
      { gene: 'KRAS', probability: 0.87, confidence: 0.90, status: 'Detected', color: MUTATION_COLORS.KRAS },
      { gene: 'ALK', probability: 0.04, confidence: 0.95, status: 'Not Detected', color: MUTATION_COLORS.ALK },
      { gene: 'ROS1', probability: 0.06, confidence: 0.93, status: 'Not Detected', color: MUTATION_COLORS.ROS1 },
      { gene: 'RET', probability: 0.03, confidence: 0.96, status: 'Not Detected', color: MUTATION_COLORS.RET },
      { gene: 'NTRK', probability: 0.02, confidence: 0.97, status: 'Not Detected', color: MUTATION_COLORS.NTRK },
      { gene: 'MET', probability: 0.08, confidence: 0.90, status: 'Not Detected', color: MUTATION_COLORS.MET },
    ],
  },
  {
    id: 'LUNGEX-2026-0003',
    age: 48,
    sex: 'F',
    histology: 'Carcinom scuamos',
    stage: 'IIA',
    status: 'processing',
    date: '2026-03-16',
    mutations: [
      { gene: 'EGFR', probability: 0.45, confidence: 0.65, status: 'Uncertain', color: MUTATION_COLORS.EGFR },
      { gene: 'KRAS', probability: 0.22, confidence: 0.78, status: 'Not Detected', color: MUTATION_COLORS.KRAS },
      { gene: 'ALK', probability: 0.68, confidence: 0.75, status: 'Uncertain', color: MUTATION_COLORS.ALK },
      { gene: 'ROS1', probability: 0.12, confidence: 0.88, status: 'Not Detected', color: MUTATION_COLORS.ROS1 },
      { gene: 'RET', probability: 0.08, confidence: 0.91, status: 'Not Detected', color: MUTATION_COLORS.RET },
      { gene: 'NTRK', probability: 0.05, confidence: 0.94, status: 'Not Detected', color: MUTATION_COLORS.NTRK },
      { gene: 'MET', probability: 0.55, confidence: 0.68, status: 'Uncertain', color: MUTATION_COLORS.MET },
    ],
  },
  {
    id: 'LUNGEX-2026-0004',
    age: 71,
    sex: 'M',
    histology: 'Carcinom cu celule mari',
    stage: 'IIIB',
    status: 'review',
    date: '2026-03-13',
    mutations: [
      { gene: 'EGFR', probability: 0.11, confidence: 0.87, status: 'Not Detected', color: MUTATION_COLORS.EGFR },
      { gene: 'KRAS', probability: 0.14, confidence: 0.84, status: 'Not Detected', color: MUTATION_COLORS.KRAS },
      { gene: 'ALK', probability: 0.78, confidence: 0.82, status: 'Detected', color: MUTATION_COLORS.ALK },
      { gene: 'ROS1', probability: 0.65, confidence: 0.76, status: 'Uncertain', color: MUTATION_COLORS.ROS1 },
      { gene: 'RET', probability: 0.25, confidence: 0.79, status: 'Not Detected', color: MUTATION_COLORS.RET },
      { gene: 'NTRK', probability: 0.18, confidence: 0.81, status: 'Not Detected', color: MUTATION_COLORS.NTRK },
      { gene: 'MET', probability: 0.42, confidence: 0.71, status: 'Uncertain', color: MUTATION_COLORS.MET },
    ],
  },
  {
    id: 'LUNGEX-2026-0005',
    age: 59,
    sex: 'M',
    histology: 'Adenocarcinom',
    stage: 'IA',
    status: 'pending',
    date: '2026-03-17',
    mutations: [
      { gene: 'EGFR', probability: 0.30, confidence: 0.75, status: 'Uncertain', color: MUTATION_COLORS.EGFR },
      { gene: 'KRAS', probability: 0.10, confidence: 0.88, status: 'Not Detected', color: MUTATION_COLORS.KRAS },
      { gene: 'ALK', probability: 0.06, confidence: 0.93, status: 'Not Detected', color: MUTATION_COLORS.ALK },
      { gene: 'ROS1', probability: 0.82, confidence: 0.85, status: 'Detected', color: MUTATION_COLORS.ROS1 },
      { gene: 'RET', probability: 0.04, confidence: 0.95, status: 'Not Detected', color: MUTATION_COLORS.RET },
      { gene: 'NTRK', probability: 0.03, confidence: 0.96, status: 'Not Detected', color: MUTATION_COLORS.NTRK },
      { gene: 'MET', probability: 0.15, confidence: 0.83, status: 'Not Detected', color: MUTATION_COLORS.MET },
    ],
  },
];

export const mockGeneExpression: GeneExpression[] = [
  { gene: 'EGFR', logFC: 3.2, pValue: 0.00001, adjPValue: 0.0001, expression: 847, referenceExpression: 120, significant: true, category: 'target' },
  { gene: 'KRAS', logFC: -0.3, pValue: 0.45, adjPValue: 0.68, expression: 95, referenceExpression: 110, significant: false, category: 'oncogene' },
  { gene: 'ALK', logFC: 0.8, pValue: 0.12, adjPValue: 0.25, expression: 156, referenceExpression: 98, significant: false, category: 'target' },
  { gene: 'ROS1', logFC: -0.5, pValue: 0.32, adjPValue: 0.55, expression: 67, referenceExpression: 89, significant: false, category: 'target' },
  { gene: 'RET', logFC: 1.1, pValue: 0.04, adjPValue: 0.09, expression: 201, referenceExpression: 95, significant: false, category: 'target' },
  { gene: 'NTRK1', logFC: -0.2, pValue: 0.62, adjPValue: 0.78, expression: 45, referenceExpression: 52, significant: false, category: 'target' },
  { gene: 'MET', logFC: 2.8, pValue: 0.00005, adjPValue: 0.0003, expression: 723, referenceExpression: 105, significant: true, category: 'target' },
  { gene: 'TP53', logFC: -2.1, pValue: 0.0002, adjPValue: 0.001, expression: 34, referenceExpression: 145, significant: true, category: 'suppressor' },
  { gene: 'PIK3CA', logFC: 1.9, pValue: 0.001, adjPValue: 0.005, expression: 389, referenceExpression: 110, significant: true, category: 'oncogene' },
  { gene: 'BRAF', logFC: 0.4, pValue: 0.28, adjPValue: 0.48, expression: 132, referenceExpression: 105, significant: false, category: 'oncogene' },
  { gene: 'HER2', logFC: 2.5, pValue: 0.00008, adjPValue: 0.0005, expression: 612, referenceExpression: 108, significant: true, category: 'target' },
  { gene: 'STK11', logFC: -1.8, pValue: 0.003, adjPValue: 0.012, expression: 42, referenceExpression: 135, significant: true, category: 'suppressor' },
  { gene: 'KEAP1', logFC: -1.5, pValue: 0.008, adjPValue: 0.025, expression: 58, referenceExpression: 148, significant: true, category: 'suppressor' },
  { gene: 'NKX2-1', logFC: 3.8, pValue: 0.000005, adjPValue: 0.00005, expression: 1205, referenceExpression: 88, significant: true, category: 'oncogene' },
  { gene: 'VEGFA', logFC: 1.6, pValue: 0.005, adjPValue: 0.018, expression: 298, referenceExpression: 98, significant: true, category: 'other' },
  { gene: 'PD-L1', logFC: 2.2, pValue: 0.0003, adjPValue: 0.002, expression: 478, referenceExpression: 95, significant: true, category: 'target' },
  { gene: 'FGFR1', logFC: 0.6, pValue: 0.18, adjPValue: 0.35, expression: 148, referenceExpression: 102, significant: false, category: 'target' },
  { gene: 'DDR2', logFC: -0.8, pValue: 0.15, adjPValue: 0.30, expression: 72, referenceExpression: 115, significant: false, category: 'other' },
  { gene: 'NTRK2', logFC: 0.3, pValue: 0.55, adjPValue: 0.72, expression: 88, referenceExpression: 75, significant: false, category: 'target' },
  { gene: 'NTRK3', logFC: -0.1, pValue: 0.78, adjPValue: 0.88, expression: 62, referenceExpression: 65, significant: false, category: 'target' },
  { gene: 'MYC', logFC: 1.4, pValue: 0.01, adjPValue: 0.03, expression: 265, referenceExpression: 100, significant: true, category: 'oncogene' },
  { gene: 'RB1', logFC: -1.2, pValue: 0.02, adjPValue: 0.05, expression: 55, referenceExpression: 120, significant: true, category: 'suppressor' },
  { gene: 'APC', logFC: -0.4, pValue: 0.35, adjPValue: 0.56, expression: 98, referenceExpression: 118, significant: false, category: 'suppressor' },
  { gene: 'ERBB3', logFC: 1.1, pValue: 0.04, adjPValue: 0.09, expression: 195, referenceExpression: 92, significant: false, category: 'oncogene' },
  { gene: 'MAP2K1', logFC: 0.7, pValue: 0.10, adjPValue: 0.22, expression: 162, referenceExpression: 105, significant: false, category: 'other' },
];

export const mockFederatedRounds: FederatedRound[] = Array.from({ length: 20 }, (_, i) => ({
  round: i + 1,
  accuracy: 0.65 + (0.28 * (1 - Math.exp(-i / 6))) + (Math.random() * 0.02 - 0.01),
  loss: 0.65 * Math.exp(-i / 5) + 0.08 + (Math.random() * 0.02),
  aucRoc: 0.68 + (0.24 * (1 - Math.exp(-i / 7))) + (Math.random() * 0.015 - 0.0075),
  sensitivity: 0.60 + (0.30 * (1 - Math.exp(-i / 6))) + (Math.random() * 0.02 - 0.01),
  specificity: 0.70 + (0.22 * (1 - Math.exp(-i / 8))) + (Math.random() * 0.015 - 0.0075),
  participatingCenters: i < 3 ? 2 : i < 8 ? 3 : i < 14 ? 4 : 5,
}));

export const mockCenters = [
  { id: 'C1', name: 'OncoTeam București', lat: 44.4268, lng: 26.1025, status: 'online' as const, cases: 85, lastSync: '2026-03-26 14:30' },
  { id: 'C2', name: 'OncoTeam Cluj-Napoca', lat: 46.7712, lng: 23.6236, status: 'online' as const, cases: 52, lastSync: '2026-03-26 14:28' },
  { id: 'C3', name: 'OncoTeam Timișoara', lat: 45.7489, lng: 21.2087, status: 'online' as const, cases: 41, lastSync: '2026-03-26 14:25' },
  { id: 'C4', name: 'OncoTeam Iași', lat: 47.1585, lng: 27.6014, status: 'syncing' as const, cases: 38, lastSync: '2026-03-26 14:15' },
  { id: 'C5', name: 'OncoTeam Constanța', lat: 44.1598, lng: 28.6348, status: 'online' as const, cases: 34, lastSync: '2026-03-26 14:22' },
];

export const mockQCMetrics = {
  rin: 7.8,
  totalReads: 42500000,
  mappingRate: 0.946,
  uniquelyMapped: 0.892,
  duplicateRate: 0.124,
  genesDetected: 18542,
  medianCV: 0.35,
};

export const mockAuditLog = [
  { timestamp: '2026-03-26 14:30:12', action: 'Model Update', node: 'C1-București', hash: '0xa3f2...8c1d', details: 'Round 20 gradients aggregated' },
  { timestamp: '2026-03-26 14:28:45', action: 'Data Sync', node: 'C2-Cluj', hash: '0xb7e1...4a2f', details: 'New case batch uploaded (5 cases)' },
  { timestamp: '2026-03-26 14:25:33', action: 'Validation', node: 'C3-Timișoara', hash: '0xc9d4...6b3e', details: 'Local validation completed: AUC 0.91' },
  { timestamp: '2026-03-26 14:22:18', action: 'Model Update', node: 'C5-Constanța', hash: '0xd1f5...7c4a', details: 'Differential privacy noise added' },
  { timestamp: '2026-03-26 14:15:02', action: 'Data Sync', node: 'C4-Iași', hash: '0xe2a6...8d5b', details: 'Syncing case batch (3 cases)...' },
  { timestamp: '2026-03-26 13:45:00', action: 'Checkpoint', node: 'Aggregator', hash: '0xf3b7...9e6c', details: 'Global model checkpoint saved' },
];
