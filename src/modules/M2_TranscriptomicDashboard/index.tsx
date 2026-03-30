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

// ── Color tokens (LUNGEX scheme — Light theme) ──────────────
const C = {
  primary: '#1E40AF',
  primaryLight: '#3B82F6',
  accent: '#0EA5E9',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#CBD5E1',
  text: '#1E293B',
  textSecondary: '#475569',
  muted: '#64748B',
  red: '#EF4444',
  redSoft: '#DC2626',
  green: '#22C55E',
  greenSoft: '#16A34A',
  blue: '#3B82F6',
  orange: '#F59E0B',
  purple: '#A78BFA',
  cyan: '#06B6D4',
} as const;

// ── Patient cohort (expanded to 30 cases) ──────────────────
const PATIENT_COHORT = [
  // Adenocarcinoma — EGFR+ (Archetype A)
  { case_id: 'LUNGEX-0001', age: 67, sex: 'M', stage: 'IIB', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0003', age: 58, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Timisoara' },
  { case_id: 'LUNGEX-0006', age: 55, sex: 'F', stage: 'IA', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0007', age: 68, sex: 'M', stage: 'IIA', histology: 'Adenocarcinoma', center: 'Cluj' },
  { case_id: 'LUNGEX-0009', age: 49, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0011', age: 61, sex: 'F', stage: 'IIIA', histology: 'Adenocarcinoma', center: 'Oradea' },
  { case_id: 'LUNGEX-0013', age: 57, sex: 'F', stage: 'IIA', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0015', age: 52, sex: 'F', stage: 'IA', histology: 'Adenocarcinoma', center: 'Iasi' },
  { case_id: 'LUNGEX-0016', age: 69, sex: 'M', stage: 'IIB', histology: 'Adenocarcinoma', center: 'Oradea' },
  { case_id: 'LUNGEX-0019', age: 56, sex: 'F', stage: 'IB', histology: 'Adenocarcinoma', center: 'Timisoara' },
  { case_id: 'LUNGEX-0021', age: 62, sex: 'M', stage: 'IIIB', histology: 'Adenocarcinoma', center: 'Cluj' },
  { case_id: 'LUNGEX-0023', age: 54, sex: 'F', stage: 'IIA', histology: 'Adenocarcinoma', center: 'Iasi' },
  { case_id: 'LUNGEX-0024', age: 71, sex: 'M', stage: 'IV', histology: 'Adenocarcinoma', center: 'Bucharest' },
  { case_id: 'LUNGEX-0026', age: 59, sex: 'M', stage: 'IIB', histology: 'Adenocarcinoma', center: 'Timisoara' },
  { case_id: 'LUNGEX-0028', age: 65, sex: 'F', stage: 'IIIA', histology: 'Adenocarcinoma', center: 'Cluj' },

  // Squamous Cell Carcinoma — KRAS+ (Archetype B)
  { case_id: 'LUNGEX-0002', age: 72, sex: 'M', stage: 'IIIA', histology: 'Squamous', center: 'Cluj' },
  { case_id: 'LUNGEX-0005', age: 63, sex: 'M', stage: 'IIIB', histology: 'Squamous', center: 'Oradea' },
  { case_id: 'LUNGEX-0010', age: 66, sex: 'M', stage: 'IIB', histology: 'Squamous', center: 'Iasi' },
  { case_id: 'LUNGEX-0014', age: 75, sex: 'M', stage: 'IIIB', histology: 'Squamous', center: 'Timisoara' },
  { case_id: 'LUNGEX-0020', age: 62, sex: 'M', stage: 'IIA', histology: 'Squamous', center: 'Iasi' },
  { case_id: 'LUNGEX-0022', age: 70, sex: 'M', stage: 'IIIA', histology: 'Squamous', center: 'Bucharest' },
  { case_id: 'LUNGEX-0025', age: 68, sex: 'F', stage: 'IIB', histology: 'Squamous', center: 'Cluj' },
  { case_id: 'LUNGEX-0027', age: 74, sex: 'M', stage: 'IV', histology: 'Squamous', center: 'Oradea' },

  // SCLC — Neuroendocrine (Archetype C)
  { case_id: 'LUNGEX-0004', age: 71, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Iasi' },
  { case_id: 'LUNGEX-0012', age: 70, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Cluj' },
  { case_id: 'LUNGEX-0018', age: 73, sex: 'M', stage: 'IV', histology: 'SCLC', center: 'Cluj' },
  { case_id: 'LUNGEX-0029', age: 76, sex: 'F', stage: 'IV', histology: 'SCLC', center: 'Bucharest' },

  // Large Cell / NSCLC-NOS (Archetypes D & E)
  { case_id: 'LUNGEX-0008', age: 74, sex: 'M', stage: 'IIIA', histology: 'Large Cell', center: 'Timisoara' },
  { case_id: 'LUNGEX-0017', age: 64, sex: 'F', stage: 'IIIA', histology: 'Large Cell', center: 'Bucharest' },
  { case_id: 'LUNGEX-0030', age: 60, sex: 'M', stage: 'IIB', histology: 'NSCLC-NOS', center: 'Iasi' },
];

// ── DEG Type ───────────────────────────────────────────────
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

// ── Pathway Data Type ──────────────────────────────────────
interface PathwayData {
  name: string;
  score: number;
  status: string;
  keyGenes: string[];
  interpretation: string;
}

// ── Molecular Subtype Type ────────────────────────────────
interface MolecularSubtypeData {
  primary: string;
  confidence: number;
  description: string;
  similarCases: number;
  dominantPathways: string;
}

// ── QC Metrics Type ──────────────────────────────────────
interface QCMetricsData {
  rin: number;
  totalReads: number;
  mappedReadsPct: number;
  genesDetected: number;
  rrnaContamination: number;
  mrnaPct: number;
}

// ── Archetype Data Type ──────────────────────────────────
interface ArchetypeData {
  degs: DEG[];
  qcMetrics: QCMetricsData;
  pathways: PathwayData[];
  subtype: MolecularSubtypeData;
}

// ── ARCHETYPE A: EGFR+ Adenocarcinoma ───────────────────
const ARCHETYPE_A_DEGS: DEG[] = [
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

// ── ARCHETYPE B: KRAS+ Squamous Cell Carcinoma ───────────
const ARCHETYPE_B_DEGS: DEG[] = [
  { rank: 1,  gene: 'KRAS',    log2FC: 5.2,  pValue: 1.1e-48, adjPValue: 5.5e-48, baselineExpr: 32.1,  tumorExpr: 2145.8, pathway: 'KRAS/MAPK signaling' },
  { rank: 2,  gene: 'TP63',    log2FC: 3.8,  pValue: 2.3e-42, adjPValue: 1.2e-41, baselineExpr: 18.5,  tumorExpr: 652.3,  pathway: 'p63 pathway' },
  { rank: 3,  gene: 'SOX2',    log2FC: 3.5,  pValue: 5.7e-40, adjPValue: 2.8e-39, baselineExpr: 14.2,  tumorExpr: 485.6,  pathway: 'Transcription regulation' },
  { rank: 4,  gene: 'FGFR1',   log2FC: 3.1,  pValue: 1.3e-38, adjPValue: 6.5e-38, baselineExpr: 22.8,  tumorExpr: 412.5,  pathway: 'FGF signaling' },
  { rank: 5,  gene: 'PIK3CA',  log2FC: 2.4,  pValue: 8.9e-32, adjPValue: 4.4e-31, baselineExpr: 41.5,  tumorExpr: 185.3,  pathway: 'PI3K/AKT signaling' },
  { rank: 6,  gene: 'CCND1',   log2FC: 3.9,  pValue: 4.2e-44, adjPValue: 2.1e-43, baselineExpr: 28.3,  tumorExpr: 725.8,  pathway: 'Cell cycle (G1/S)' },
  { rank: 7,  gene: 'CDK4',    log2FC: 3.2,  pValue: 5.5e-39, adjPValue: 2.7e-38, baselineExpr: 35.6,  tumorExpr: 458.2,  pathway: 'Cell cycle regulation' },
  { rank: 8,  gene: 'CDKN2A',  log2FC: -4.1, pValue: 3.1e-46, adjPValue: 1.5e-45, baselineExpr: 125.8, tumorExpr: 8.5,    pathway: 'Cell cycle checkpoint' },
  { rank: 9,  gene: 'CCNE1',   log2FC: 3.5,  pValue: 1.2e-41, adjPValue: 6.0e-41, baselineExpr: 32.1,  tumorExpr: 589.4,  pathway: 'S-phase progression' },
  { rank: 10, gene: 'E2F1',    log2FC: 3.1,  pValue: 3.4e-38, adjPValue: 1.7e-37, baselineExpr: 58.2,  tumorExpr: 515.8,  pathway: 'E2F target genes' },
  { rank: 11, gene: 'NFkB1',   log2FC: 2.8,  pValue: 2.1e-35, adjPValue: 1.0e-34, baselineExpr: 45.3,  tumorExpr: 358.6,  pathway: 'NF-kB signaling' },
  { rank: 12, gene: 'IL6',     log2FC: 3.3,  pValue: 8.9e-40, adjPValue: 4.4e-39, baselineExpr: 12.1,  tumorExpr: 325.8,  pathway: 'Inflammatory response' },
  { rank: 13, gene: 'IL8',     log2FC: 3.7,  pValue: 2.2e-43, adjPValue: 1.1e-42, baselineExpr: 8.5,   tumorExpr: 421.3,  pathway: 'Cytokine signaling' },
  { rank: 14, gene: 'TNF',     log2FC: 2.9,  pValue: 1.5e-36, adjPValue: 7.5e-36, baselineExpr: 18.3,  tumorExpr: 285.6,  pathway: 'Inflammatory' },
  { rank: 15, gene: 'MYC',     log2FC: 2.5,  pValue: 4.3e-33, adjPValue: 2.1e-32, baselineExpr: 22.8,  tumorExpr: 215.3,  pathway: 'Oncogenic driver' },
  { rank: 16, gene: 'CCNB1',   log2FC: 3.6,  pValue: 6.7e-42, adjPValue: 3.3e-41, baselineExpr: 25.6,  tumorExpr: 542.8,  pathway: 'G2/M transition' },
  { rank: 17, gene: 'EGFR',    log2FC: 1.2,  pValue: 8.2e-16, adjPValue: 4.1e-15, baselineExpr: 98.5,  tumorExpr: 218.3,  pathway: 'EGFR signaling' },
  { rank: 18, gene: 'VEGFA',   log2FC: 2.8,  pValue: 1.4e-34, adjPValue: 7.0e-34, baselineExpr: 19.2,  tumorExpr: 425.6,  pathway: 'Angiogenesis' },
  { rank: 19, gene: 'STAT3',   log2FC: 2.4,  pValue: 5.6e-31, adjPValue: 2.8e-30, baselineExpr: 35.8,  tumorExpr: 245.3,  pathway: 'STAT signaling' },
  { rank: 20, gene: 'SERPINE1', log2FC: 2.3,  pValue: 2.3e-29, adjPValue: 1.1e-28, baselineExpr: 16.4,  tumorExpr: 185.6,  pathway: 'EMT signaling' },
];

// ── ARCHETYPE C: SCLC (Neuroendocrine) ────────────────────
const ARCHETYPE_C_DEGS: DEG[] = [
  { rank: 1,  gene: 'ASCL1',   log2FC: 5.8,  pValue: 1.2e-52, adjPValue: 6.0e-52, baselineExpr: 5.2,   tumorExpr: 1285.6, pathway: 'Neuroendocrine' },
  { rank: 2,  gene: 'NEUROD1', log2FC: 5.3,  pValue: 4.5e-48, adjPValue: 2.2e-47, baselineExpr: 3.8,   tumorExpr: 892.5,  pathway: 'Neuroendocrine' },
  { rank: 3,  gene: 'SYP',     log2FC: 4.9,  pValue: 2.3e-45, adjPValue: 1.1e-44, baselineExpr: 8.5,   tumorExpr: 658.3,  pathway: 'Neuroendocrine markers' },
  { rank: 4,  gene: 'CHGA',    log2FC: 4.7,  pValue: 5.8e-43, adjPValue: 2.9e-42, baselineExpr: 6.3,   tumorExpr: 542.8,  pathway: 'Neuroendocrine' },
  { rank: 5,  gene: 'TP53',    log2FC: -5.2, pValue: 3.2e-48, adjPValue: 1.6e-47, baselineExpr: 95.2,  tumorExpr: 2.1,    pathway: 'p53 pathway (inactivated)' },
  { rank: 6,  gene: 'RB1',     log2FC: -4.8, pValue: 1.1e-44, adjPValue: 5.5e-44, baselineExpr: 118.5, tumorExpr: 3.5,    pathway: 'Rb pathway (inactivated)' },
  { rank: 7,  gene: 'DLL3',    log2FC: 4.5,  pValue: 8.9e-42, adjPValue: 4.4e-41, baselineExpr: 4.2,   tumorExpr: 385.2,  pathway: 'Notch signaling' },
  { rank: 8,  gene: 'INSM1',   log2FC: 4.8,  pValue: 2.3e-44, adjPValue: 1.1e-43, baselineExpr: 6.8,   tumorExpr: 625.3,  pathway: 'Neuroendocrine regulation' },
  { rank: 9,  gene: 'MYC',     log2FC: 3.9,  pValue: 1.5e-38, adjPValue: 7.5e-38, baselineExpr: 18.5,  tumorExpr: 412.8,  pathway: 'Oncogenic driver' },
  { rank: 10, gene: 'MYCL',    log2FC: 4.2,  pValue: 5.2e-41, adjPValue: 2.6e-40, baselineExpr: 12.3,  tumorExpr: 485.6,  pathway: 'MYC family' },
  { rank: 11, gene: 'CCND1',   log2FC: 3.8,  pValue: 3.1e-37, adjPValue: 1.5e-36, baselineExpr: 32.1,  tumorExpr: 485.2,  pathway: 'Cell cycle (high)' },
  { rank: 12, gene: 'CDK4',    log2FC: 3.5,  pValue: 8.7e-36, adjPValue: 4.3e-35, baselineExpr: 38.2,  tumorExpr: 418.5,  pathway: 'G1/S checkpoint' },
  { rank: 13, gene: 'CCNE1',   log2FC: 3.9,  pValue: 2.1e-38, adjPValue: 1.0e-37, baselineExpr: 28.5,  tumorExpr: 521.8,  pathway: 'S-phase progression' },
  { rank: 14, gene: 'CCNB1',   log2FC: 3.7,  pValue: 5.5e-37, adjPValue: 2.7e-36, baselineExpr: 22.3,  tumorExpr: 425.6,  pathway: 'G2/M checkpoint' },
  { rank: 15, gene: 'E2F1',    log2FC: 3.6,  pValue: 1.2e-35, adjPValue: 6.0e-35, baselineExpr: 52.8,  tumorExpr: 512.3,  pathway: 'E2F target genes' },
  { rank: 16, gene: 'PIK3CA',  log2FC: 2.1,  pValue: 3.2e-26, adjPValue: 1.6e-25, baselineExpr: 48.2,  tumorExpr: 185.3,  pathway: 'PI3K/AKT (moderate)' },
  { rank: 17, gene: 'AKT1',    log2FC: 1.8,  pValue: 1.5e-23, adjPValue: 7.5e-23, baselineExpr: 72.5,  tumorExpr: 258.3,  pathway: 'PI3K/AKT signaling' },
  { rank: 18, gene: 'VEGFA',   log2FC: 2.5,  pValue: 2.8e-31, adjPValue: 1.4e-30, baselineExpr: 18.2,  tumorExpr: 285.6,  pathway: 'Angiogenesis' },
  { rank: 19, gene: 'HIF1A',   log2FC: 1.9,  pValue: 4.2e-24, adjPValue: 2.1e-23, baselineExpr: 35.8,  tumorExpr: 185.3,  pathway: 'Hypoxia signaling' },
  { rank: 20, gene: 'SLC5A1',  log2FC: 3.2,  pValue: 6.5e-33, adjPValue: 3.2e-32, baselineExpr: 8.5,   tumorExpr: 325.8,  pathway: 'Glucose metabolism' },
];

// ── ARCHETYPE D: ALK+ Adenocarcinoma ──────────────────────
const ARCHETYPE_D_DEGS: DEG[] = [
  { rank: 1,  gene: 'ALK',     log2FC: 5.1,  pValue: 2.3e-46, adjPValue: 1.1e-45, baselineExpr: 12.3,  tumorExpr: 1542.8, pathway: 'ALK/RAS signaling' },
  { rank: 2,  gene: 'EML4',    log2FC: 4.8,  pValue: 5.2e-44, adjPValue: 2.6e-43, baselineExpr: 18.5,  tumorExpr: 1285.3, pathway: 'ALK fusion partner' },
  { rank: 3,  gene: 'KRAS',    log2FC: 2.8,  pValue: 2.1e-33, adjPValue: 1.0e-32, baselineExpr: 35.2,  tumorExpr: 285.6,  pathway: 'MAPK/RAS pathway' },
  { rank: 4,  gene: 'PIK3CA',  log2FC: 2.5,  pValue: 4.5e-32, adjPValue: 2.2e-31, baselineExpr: 49.8,  tumorExpr: 285.2,  pathway: 'PI3K/AKT signaling' },
  { rank: 5,  gene: 'AKT1',    log2FC: 2.2,  pValue: 1.2e-29, adjPValue: 6.0e-29, baselineExpr: 75.3,  tumorExpr: 425.8,  pathway: 'PI3K/AKT pathway' },
  { rank: 6,  gene: 'MAPK1',   log2FC: 2.4,  pValue: 3.8e-31, adjPValue: 1.9e-30, baselineExpr: 62.1,  tumorExpr: 385.3,  pathway: 'MAPK/ERK signaling' },
  { rank: 7,  gene: 'CCND1',   log2FC: 3.1,  pValue: 1.5e-37, adjPValue: 7.5e-37, baselineExpr: 32.8,  tumorExpr: 512.3,  pathway: 'Cell cycle (G1/S)' },
  { rank: 8,  gene: 'CDK4',    log2FC: 2.8,  pValue: 2.8e-34, adjPValue: 1.4e-33, baselineExpr: 38.5,  tumorExpr: 385.2,  pathway: 'Cell cycle regulation' },
  { rank: 9,  gene: 'CCNE1',   log2FC: 2.9,  pValue: 8.2e-36, adjPValue: 4.1e-35, baselineExpr: 35.2,  tumorExpr: 428.5,  pathway: 'S-phase progression' },
  { rank: 10, gene: 'E2F1',    log2FC: 2.5,  pValue: 5.1e-32, adjPValue: 2.5e-31, baselineExpr: 65.2,  tumorExpr: 385.8,  pathway: 'Transcription factor' },
  { rank: 11, gene: 'MYC',     log2FC: 2.3,  pValue: 1.4e-30, adjPValue: 7.0e-30, baselineExpr: 25.3,  tumorExpr: 285.6,  pathway: 'Oncogenic driver' },
  { rank: 12, gene: 'FGFR2',   log2FC: 2.0,  pValue: 1.8e-27, adjPValue: 9.0e-27, baselineExpr: 28.5,  tumorExpr: 185.3,  pathway: 'Growth factor signaling' },
  { rank: 13, gene: 'FGFR3',   log2FC: 1.9,  pValue: 4.2e-26, adjPValue: 2.1e-25, baselineExpr: 32.1,  tumorExpr: 195.8,  pathway: 'FGF signaling' },
  { rank: 14, gene: 'VEGFA',   log2FC: 2.7,  pValue: 3.3e-34, adjPValue: 1.6e-33, baselineExpr: 20.5,  tumorExpr: 385.3,  pathway: 'Angiogenesis' },
  { rank: 15, gene: 'ANGPT2',  log2FC: 2.4,  pValue: 8.9e-31, adjPValue: 4.4e-30, baselineExpr: 15.8,  tumorExpr: 285.2,  pathway: 'Angiogenesis/vessel remodeling' },
  { rank: 16, gene: 'HIF1A',   log2FC: 1.8,  pValue: 2.1e-24, adjPValue: 1.0e-23, baselineExpr: 38.2,  tumorExpr: 185.6,  pathway: 'Hypoxia response' },
  { rank: 17, gene: 'EGFR',    log2FC: 0.5,  pValue: 3.2e-8,  adjPValue: 1.6e-7,  baselineExpr: 105.2, tumorExpr: 125.8,  pathway: 'EGFR signaling (low)' },
  { rank: 18, gene: 'WNT3',    log2FC: 1.5,  pValue: 6.2e-21, adjPValue: 3.1e-20, baselineExpr: 16.2,  tumorExpr: 85.3,   pathway: 'Wnt signaling' },
  { rank: 19, gene: 'CTNNB1',  log2FC: 1.2,  pValue: 1.8e-18, adjPValue: 9.0e-18, baselineExpr: 92.5,  tumorExpr: 185.2,  pathway: 'Wnt/Beta-catenin' },
  { rank: 20, gene: 'SERPINE1', log2FC: 2.1,  pValue: 3.5e-28, adjPValue: 1.7e-27, baselineExpr: 18.1,  tumorExpr: 185.6,  pathway: 'Angiogenesis/EMT' },
];

// ── ARCHETYPE E: Large Cell / NSCLC-NOS (Triple WT) ────────
const ARCHETYPE_E_DEGS: DEG[] = [
  { rank: 1,  gene: 'MYC',     log2FC: 3.2,  pValue: 2.5e-38, adjPValue: 1.2e-37, baselineExpr: 26.3,  tumorExpr: 485.2,  pathway: 'Oncogenic driver' },
  { rank: 2,  gene: 'MYCN',    log2FC: 2.8,  pValue: 1.8e-34, adjPValue: 9.0e-34, baselineExpr: 18.5,  tumorExpr: 325.8,  pathway: 'MYC family' },
  { rank: 3,  gene: 'CCND1',   log2FC: 2.9,  pValue: 4.2e-36, adjPValue: 2.1e-35, baselineExpr: 32.1,  tumorExpr: 455.3,  pathway: 'Cell cycle (G1/S)' },
  { rank: 4,  gene: 'CDK4',    log2FC: 2.5,  pValue: 5.8e-32, adjPValue: 2.9e-31, baselineExpr: 35.8,  tumorExpr: 325.6,  pathway: 'Cell cycle regulation' },
  { rank: 5,  gene: 'CCNE1',   log2FC: 2.6,  pValue: 1.2e-33, adjPValue: 6.0e-33, baselineExpr: 33.2,  tumorExpr: 385.8,  pathway: 'S-phase progression' },
  { rank: 6,  gene: 'CCNB1',   log2FC: 2.9,  pValue: 2.8e-35, adjPValue: 1.4e-34, baselineExpr: 24.5,  tumorExpr: 425.3,  pathway: 'G2/M transition' },
  { rank: 7,  gene: 'E2F1',    log2FC: 2.4,  pValue: 8.5e-31, adjPValue: 4.2e-30, baselineExpr: 61.2,  tumorExpr: 425.8,  pathway: 'Transcription regulation' },
  { rank: 8,  gene: 'CDK2',    log2FC: 2.3,  pValue: 2.1e-29, adjPValue: 1.0e-28, baselineExpr: 42.3,  tumorExpr: 365.2,  pathway: 'Cell cycle checkpoint' },
  { rank: 9,  gene: 'NFkB1',   log2FC: 2.2,  pValue: 5.2e-28, adjPValue: 2.6e-27, baselineExpr: 48.5,  tumorExpr: 325.8,  pathway: 'NF-kB signaling' },
  { rank: 10, gene: 'IL6',     log2FC: 2.5,  pValue: 1.5e-30, adjPValue: 7.5e-30, baselineExpr: 14.2,  tumorExpr: 285.3,  pathway: 'Inflammatory response' },
  { rank: 11, gene: 'IL8',     log2FC: 2.8,  pValue: 8.9e-33, adjPValue: 4.4e-32, baselineExpr: 10.5,  tumorExpr: 365.2,  pathway: 'Cytokine signaling' },
  { rank: 12, gene: 'TNF',     log2FC: 2.1,  pValue: 3.2e-27, adjPValue: 1.6e-26, baselineExpr: 22.3,  tumorExpr: 238.5,  pathway: 'TNF pathway' },
  { rank: 13, gene: 'PIK3CA',  log2FC: 1.8,  pValue: 1.2e-23, adjPValue: 6.0e-23, baselineExpr: 45.8,  tumorExpr: 185.3,  pathway: 'PI3K/AKT signaling' },
  { rank: 14, gene: 'AKT1',    log2FC: 1.5,  pValue: 2.8e-21, adjPValue: 1.4e-20, baselineExpr: 72.1,  tumorExpr: 215.8,  pathway: 'AKT pathway' },
  { rank: 15, gene: 'KRAS',    log2FC: 1.6,  pValue: 5.1e-22, adjPValue: 2.5e-21, baselineExpr: 38.5,  tumorExpr: 165.2,  pathway: 'RAS/MAPK signaling' },
  { rank: 16, gene: 'VEGFA',   log2FC: 2.3,  pValue: 1.8e-28, adjPValue: 9.0e-28, baselineExpr: 17.8,  tumorExpr: 285.6,  pathway: 'Angiogenesis' },
  { rank: 17, gene: 'ANGPT2',  log2FC: 2.0,  pValue: 4.2e-26, adjPValue: 2.1e-25, baselineExpr: 13.5,  tumorExpr: 185.3,  pathway: 'Vessel remodeling' },
  { rank: 18, gene: 'HIF1A',   log2FC: 1.6,  pValue: 1.5e-22, adjPValue: 7.5e-22, baselineExpr: 36.2,  tumorExpr: 155.8,  pathway: 'Hypoxia response' },
  { rank: 19, gene: 'WNT3',    log2FC: 1.3,  pValue: 3.8e-19, adjPValue: 1.9e-18, baselineExpr: 15.2,  tumorExpr: 65.3,   pathway: 'Wnt signaling' },
  { rank: 20, gene: 'CTNNB1',  log2FC: 0.9,  pValue: 5.2e-16, adjPValue: 2.6e-15, baselineExpr: 88.3,  tumorExpr: 165.2,  pathway: 'Wnt/Beta-catenin' },
];

// ── Pathway data for each archetype ──────────────────────
const ARCHETYPE_A_PATHWAYS: PathwayData[] = [
  { name: 'EGFR/MAPK', score: 0.92, status: 'Highly Activated', keyGenes: ['EGFR', 'KRAS', 'RAF1', 'ERK1', 'ERK2'], interpretation: 'Strong EGFR-driven MAPK pathway activation consistent with EGFR mutation status' },
  { name: 'Cell Cycle', score: 0.88, status: 'Highly Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CDK2'], interpretation: 'Strong cell cycle progression signature with G1/S transition activation' },
  { name: 'Angiogenesis', score: 0.82, status: 'Activated', keyGenes: ['VEGFA', 'HIF1A', 'ANGPT2', 'FLT1'], interpretation: 'Robust vascularization signals' },
  { name: 'PI3K/AKT', score: 0.78, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN', 'GSK3B'], interpretation: 'Moderate PI3K/AKT pathway activation' },
  { name: 'Wnt', score: 0.65, status: 'Activated', keyGenes: ['CTNNB1', 'TCF4', 'WNT3', 'LEF1'], interpretation: 'Wnt/Beta-catenin signaling moderately activated' },
  { name: 'p53', score: 0.35, status: 'Partially Inactivated', keyGenes: ['TP53', 'RB1', 'MDM2', 'CDKN1A'], interpretation: 'p53-mediated checkpoint reduced but not completely absent' },
];

const ARCHETYPE_B_PATHWAYS: PathwayData[] = [
  { name: 'KRAS/MAPK', score: 0.88, status: 'Highly Activated', keyGenes: ['KRAS', 'RAF1', 'ERK1', 'ERK2'], interpretation: 'Strong KRAS-driven MAPK signaling characteristic of squamous cell carcinoma' },
  { name: 'Cell Cycle', score: 0.85, status: 'Highly Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CCNB1'], interpretation: 'Elevated cell cycle progression with robust G1/S and G2/M transition activity' },
  { name: 'NF-kB/Inflammatory', score: 0.79, status: 'Activated', keyGenes: ['NFkB1', 'IL6', 'IL8', 'TNF'], interpretation: 'Strong inflammatory signaling pathway activation' },
  { name: 'PI3K/AKT', score: 0.62, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Moderate PI3K/AKT pathway activity' },
  { name: 'p53', score: 0.22, status: 'Inactivated', keyGenes: ['TP53', 'CDKN1A', 'MDM2'], interpretation: 'Severely compromised p53 checkpoint function' },
  { name: 'Wnt', score: 0.38, status: 'Low Activity', keyGenes: ['CTNNB1', 'TCF4', 'WNT3'], interpretation: 'Minimal Wnt pathway involvement in this subtype' },
];

const ARCHETYPE_C_PATHWAYS: PathwayData[] = [
  { name: 'Neuroendocrine', score: 0.95, status: 'Highly Activated', keyGenes: ['ASCL1', 'NEUROD1', 'SYP', 'CHGA'], interpretation: 'Dominant neuroendocrine differentiation signature characteristic of SCLC' },
  { name: 'Cell Cycle', score: 0.93, status: 'Highly Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CCNB1'], interpretation: 'Extremely elevated cell cycle activity reflecting aggressive proliferation' },
  { name: 'p53', score: 0.08, status: 'Deeply Inactivated', keyGenes: ['TP53', 'RB1', 'MDM2'], interpretation: 'Nearly complete p53 and Rb pathway inactivation (defining feature of SCLC)' },
  { name: 'PI3K/AKT', score: 0.55, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Moderate PI3K/AKT pathway activation' },
  { name: 'MAPK', score: 0.35, status: 'Low Activity', keyGenes: ['KRAS', 'RAF1', 'ERK1'], interpretation: 'Minimal MAPK signaling in SCLC' },
  { name: 'Wnt', score: 0.28, status: 'Suppressed', keyGenes: ['CTNNB1', 'TCF4', 'WNT3'], interpretation: 'Wnt pathway largely inactive in neuroendocrine differentiation' },
];

const ARCHETYPE_D_PATHWAYS: PathwayData[] = [
  { name: 'ALK/RAS', score: 0.87, status: 'Highly Activated', keyGenes: ['ALK', 'EML4', 'KRAS', 'MAPK1'], interpretation: 'Strong ALK fusion-driven signaling with downstream RAS pathway activation' },
  { name: 'PI3K/AKT', score: 0.74, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Robust PI3K/AKT pathway activation' },
  { name: 'Cell Cycle', score: 0.71, status: 'Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1'], interpretation: 'Moderate cell cycle progression activity' },
  { name: 'Angiogenesis', score: 0.68, status: 'Activated', keyGenes: ['VEGFA', 'ANGPT2', 'HIF1A'], interpretation: 'Strong angiogenic signaling' },
  { name: 'p53', score: 0.52, status: 'Partially Active', keyGenes: ['TP53', 'RB1', 'MDM2'], interpretation: 'Moderate p53 pathway activity maintained' },
  { name: 'Wnt', score: 0.48, status: 'Moderate', keyGenes: ['CTNNB1', 'TCF4', 'WNT3'], interpretation: 'Moderate Wnt pathway activity' },
];

const ARCHETYPE_E_PATHWAYS: PathwayData[] = [
  { name: 'Cell Cycle', score: 0.75, status: 'Activated', keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CCNB1'], interpretation: 'Elevated cell cycle progression without dominant driver' },
  { name: 'NF-kB/Inflammatory', score: 0.68, status: 'Activated', keyGenes: ['NFkB1', 'IL6', 'IL8', 'TNF'], interpretation: 'Moderate inflammatory signaling' },
  { name: 'Angiogenesis', score: 0.62, status: 'Activated', keyGenes: ['VEGFA', 'ANGPT2', 'HIF1A'], interpretation: 'Moderate angiogenic activity' },
  { name: 'PI3K/AKT', score: 0.55, status: 'Activated', keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Moderate PI3K/AKT pathway activity' },
  { name: 'MAPK', score: 0.48, status: 'Moderate', keyGenes: ['KRAS', 'MAPK1', 'ERK1'], interpretation: 'Moderate MAPK signaling activity' },
  { name: 'p53', score: 0.32, status: 'Partially Inactivated', keyGenes: ['TP53', 'RB1', 'MDM2'], interpretation: 'p53 checkpoint partially compromised' },
];

// ── Molecular Subtype Data ──────────────────────────────
const ARCHETYPE_A_SUBTYPE: MolecularSubtypeData = {
  primary: 'TRACERx_C1',
  confidence: 0.91,
  description: 'EGFR-mutant adeno with high MAPK/PI3K co-activation, elevated proliferation',
  similarCases: 8,
  dominantPathways: 'EGFR/MAPK (92%), Cell Cycle (88%), Angiogenesis (82%)',
};

const ARCHETYPE_B_SUBTYPE: MolecularSubtypeData = {
  primary: 'SCC_KRAS_C2',
  confidence: 0.88,
  description: 'KRAS+ squamous cell carcinoma with TP63/SOX2 amplification, strong inflammatory signature',
  similarCases: 5,
  dominantPathways: 'KRAS/MAPK (88%), Cell Cycle (85%), NF-kB/Inflammatory (79%)',
};

const ARCHETYPE_C_SUBTYPE: MolecularSubtypeData = {
  primary: 'SCLC_NE_C3',
  confidence: 0.94,
  description: 'Neuroendocrine SCLC with TP53/RB1 loss, high proliferation index, ASCL1+ signature',
  similarCases: 2,
  dominantPathways: 'Neuroendocrine (95%), Cell Cycle (93%), p53 inactivated (8%)',
};

const ARCHETYPE_D_SUBTYPE: MolecularSubtypeData = {
  primary: 'ALK_Fusion_C4',
  confidence: 0.89,
  description: 'ALK-fusion positive adenocarcinoma with strong ALK/RAS and PI3K/AKT co-activation',
  similarCases: 3,
  dominantPathways: 'ALK/RAS (87%), PI3K/AKT (74%), Angiogenesis (68%)',
};

const ARCHETYPE_E_SUBTYPE: MolecularSubtypeData = {
  primary: 'NSCLC_NOS_C5',
  confidence: 0.76,
  description: 'Large cell/NSCLC-NOS (triple WT) with heterogeneous expression, moderate cell cycle elevation',
  similarCases: 2,
  dominantPathways: 'Cell Cycle (75%), NF-kB/Inflammatory (68%), Angiogenesis (62%)',
};

// ── QC Metrics Data ─────────────────────────────────────
const ARCHETYPE_A_QC: QCMetricsData = {
  rin: 7.8,
  totalReads: 48300000,
  mappedReadsPct: 92.3,
  genesDetected: 18923,
  rrnaContamination: 1.2,
  mrnaPct: 78.5,
};

const ARCHETYPE_B_QC: QCMetricsData = {
  rin: 7.2,
  totalReads: 41200000,
  mappedReadsPct: 90.8,
  genesDetected: 17845,
  rrnaContamination: 1.5,
  mrnaPct: 76.3,
};

const ARCHETYPE_C_QC: QCMetricsData = {
  rin: 6.9,
  totalReads: 38500000,
  mappedReadsPct: 89.2,
  genesDetected: 16890,
  rrnaContamination: 2.1,
  mrnaPct: 74.2,
};

const ARCHETYPE_D_QC: QCMetricsData = {
  rin: 8.1,
  totalReads: 52100000,
  mappedReadsPct: 93.5,
  genesDetected: 19450,
  rrnaContamination: 0.8,
  mrnaPct: 81.2,
};

const ARCHETYPE_E_QC: QCMetricsData = {
  rin: 7.4,
  totalReads: 44800000,
  mappedReadsPct: 91.5,
  genesDetected: 18200,
  rrnaContamination: 1.3,
  mrnaPct: 77.8,
};

// ── Master Archetype Data Record ────────────────────────
const ARCHETYPE_DATA: Record<string, ArchetypeData> = {
  A: {
    degs: ARCHETYPE_A_DEGS,
    qcMetrics: ARCHETYPE_A_QC,
    pathways: ARCHETYPE_A_PATHWAYS,
    subtype: ARCHETYPE_A_SUBTYPE,
  },
  B: {
    degs: ARCHETYPE_B_DEGS,
    qcMetrics: ARCHETYPE_B_QC,
    pathways: ARCHETYPE_B_PATHWAYS,
    subtype: ARCHETYPE_B_SUBTYPE,
  },
  C: {
    degs: ARCHETYPE_C_DEGS,
    qcMetrics: ARCHETYPE_C_QC,
    pathways: ARCHETYPE_C_PATHWAYS,
    subtype: ARCHETYPE_C_SUBTYPE,
  },
  D: {
    degs: ARCHETYPE_D_DEGS,
    qcMetrics: ARCHETYPE_D_QC,
    pathways: ARCHETYPE_D_PATHWAYS,
    subtype: ARCHETYPE_D_SUBTYPE,
  },
  E: {
    degs: ARCHETYPE_E_DEGS,
    qcMetrics: ARCHETYPE_E_QC,
    pathways: ARCHETYPE_E_PATHWAYS,
    subtype: ARCHETYPE_E_SUBTYPE,
  },
};

// ── Case-to-Archetype Mapping ───────────────────────────
const CASE_ARCHETYPE: Record<string, string> = {
  'LUNGEX-0001': 'A', 'LUNGEX-0003': 'A', 'LUNGEX-0006': 'A', 'LUNGEX-0007': 'A', 'LUNGEX-0009': 'A',
  'LUNGEX-0011': 'A', 'LUNGEX-0013': 'A', 'LUNGEX-0015': 'A', 'LUNGEX-0016': 'A', 'LUNGEX-0019': 'A',
  'LUNGEX-0021': 'A', 'LUNGEX-0023': 'A', 'LUNGEX-0024': 'A', 'LUNGEX-0026': 'A', 'LUNGEX-0028': 'A',
  'LUNGEX-0002': 'B', 'LUNGEX-0005': 'B', 'LUNGEX-0010': 'B', 'LUNGEX-0014': 'B', 'LUNGEX-0020': 'B',
  'LUNGEX-0022': 'B', 'LUNGEX-0025': 'B', 'LUNGEX-0027': 'B',
  'LUNGEX-0004': 'C', 'LUNGEX-0012': 'C', 'LUNGEX-0018': 'C', 'LUNGEX-0029': 'C',
  'LUNGEX-0008': 'D', 'LUNGEX-0017': 'D',
  'LUNGEX-0030': 'E',
};

// ── Helpers ─────────────────────────────────────────────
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

// ── Patient Selector ────────────────────────────────────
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
        className="flex items-center gap-3 rounded-lg px-4 py-3 w-full transition-colors hover:bg-gray-50"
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
                className="w-full flex items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-gray-50"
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

// ── QC Metrics Bar ──────────────────────────────────────
interface QCMetricsBarProps {
  selectedCase: string;
}

const QCMetricsBar: React.FC<QCMetricsBarProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const qcMetrics = ARCHETYPE_DATA[archetypeId].qcMetrics;

  const metrics = [
    { icon: <Dna size={16} />, label: 'RIN Score', value: fmt(qcMetrics.rin, 1), sub: 'RNA Integrity', status: qcMetrics.rin >= 7.0 ? 'pass' : 'warn' },
    { icon: <BarChart3 size={16} />, label: 'Total Reads', value: `${(qcMetrics.totalReads / 1e6).toFixed(1)}M`, sub: 'MACE-Seq', status: 'pass' },
    { icon: <Target size={16} />, label: 'Mapped Reads', value: `${qcMetrics.mappedReadsPct}%`, sub: 'Alignment rate', status: qcMetrics.mappedReadsPct >= 90 ? 'pass' : 'warn' },
    { icon: <FlaskConical size={16} />, label: 'Genes Detected', value: qcMetrics.genesDetected.toLocaleString(), sub: 'Unique genes', status: 'pass' },
    { icon: <Shield size={16} />, label: 'rRNA', value: `${qcMetrics.rrnaContamination}%`, sub: 'Contamination', status: qcMetrics.rrnaContamination <= 5 ? 'pass' : 'warn' },
    { icon: <Activity size={16} />, label: 'mRNA', value: `${qcMetrics.mrnaPct}%`, sub: 'Enrichment', status: qcMetrics.mrnaPct >= 70 ? 'pass' : 'warn' },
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

// ── Volcano Plot ────────────────────────────────────────
interface VolcanoPoint {
  gene: string;
  x: number;
  y: number;
  significant: boolean;
  upregulated: boolean;
}

interface VolcanoPlotProps {
  selectedCase: string;
}

const VolcanoPlot: React.FC<VolcanoPlotProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const degs = ARCHETYPE_DATA[archetypeId].degs;

  const points: VolcanoPoint[] = useMemo(
    () =>
      degs.map(g => ({
        gene: g.gene,
        x: g.log2FC,
        y: negLog10(g.adjPValue),
        significant: g.adjPValue < 0.05 && Math.abs(g.log2FC) >= 1,
        upregulated: g.log2FC > 0,
      })),
    [degs],
  );

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload as VolcanoPoint;
    const src = degs.find(g => g.gene === d.gene)!;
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
          <span className="flex items-center gap-1" style={{ color: C.muted }}><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#94A3B8' }} /> Not significant</span>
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
            domain={[-6, 6]}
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
          <Scatter data={points} fill="#94A3B8">
            {points.map((p, i) => (
              <Cell
                key={i}
                fill={p.significant ? (p.upregulated ? C.red : C.blue) : '#94A3B8'}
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

// ── Expression Heatmap ──────────────────────────────────
function heatmapColor(value: number, max: number): string {
  const t = Math.min(value / max, 1);
  if (t < 0.33) {
    const s = t / 0.33;
    const r = Math.round(226 + 5 * s);
    const g = Math.round(232 - 20 * s);
    const b = Math.round(240 - 30 * s);
    return `rgb(${r},${g},${b})`;
  }
  if (t < 0.66) {
    const s = (t - 0.33) / 0.33;
    const r = Math.round(231 + 24 * s);
    const g = Math.round(212 - 50 * s);
    const b = Math.round(210 - 80 * s);
    return `rgb(${r},${g},${b})`;
  }
  const s = (t - 0.66) / 0.34;
  const r = Math.round(255 - 24 * s);
  const g = Math.round(162 - 94 * s);
  const b = Math.round(130 - 86 * s);
  return `rgb(${r},${g},${b})`;
}

interface ExpressionHeatmapProps {
  selectedCase: string;
}

const ExpressionHeatmap: React.FC<ExpressionHeatmapProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const degs = ARCHETYPE_DATA[archetypeId].degs;

  const maxExpr = useMemo(
    () => Math.max(...degs.map(g => Math.max(g.baselineExpr, g.tumorExpr))),
    [degs],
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
        {degs.map(g => {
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
                style={{ backgroundColor: heatmapColor(g.baselineExpr, maxExpr), color: g.baselineExpr > maxExpr * 0.5 ? '#FFFFFF' : '#1E293B' }}
                title={`${g.gene} Baseline: ${g.baselineExpr} TPM`}
              >
                {g.baselineExpr}
              </div>
              <div
                className="flex-1 h-[22px] flex items-center justify-center text-[9px] font-semibold transition-opacity group-hover:opacity-80 cursor-default"
                style={{ backgroundColor: heatmapColor(g.tumorExpr, maxExpr), color: g.tumorExpr > maxExpr * 0.5 ? '#FFFFFF' : '#1E293B' }}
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
          style={{ background: `linear-gradient(to right, #E2E8F0, #93C5FD, #FCA5A5, #EF4444)` }}
        />
        <span className="text-[9px]" style={{ color: C.muted }}>High expression</span>
      </div>
    </div>
  );
};

// ── Pathway Activation Panel ────────────────────────────
interface PathwayActivationPanelProps {
  selectedCase: string;
}

const PathwayActivationPanel: React.FC<PathwayActivationPanelProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const pathways = ARCHETYPE_DATA[archetypeId].pathways;
  const [selectedPathway, setSelectedPathway] = useState<PathwayData | null>(null);

  const radarData = pathways.map(p => ({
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
          {pathways.map(p => (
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

// ── Molecular Subtype Assignment ────────────────────────
interface MolecularSubtypePanelProps {
  selectedCase: string;
}

const MolecularSubtypePanel: React.FC<MolecularSubtypePanelProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const subtype = ARCHETYPE_DATA[archetypeId].subtype;

  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}>
      <h3 className="text-sm font-semibold mb-3 tracking-wide uppercase" style={{ color: C.accent }}>
        Molecular Subtype Assignment
      </h3>
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Subtype badge */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center rounded-xl px-6 py-5" style={{ backgroundColor: `${C.primary}33`, border: `2px solid ${C.primary}` }}>
          <span className="text-[10px] uppercase tracking-wider font-medium mb-1" style={{ color: C.muted }}>Assigned Subtype</span>
          <span className="text-2xl font-black tracking-tight" style={{ color: C.accent }}>{subtype.primary}</span>
          <div className="flex items-center gap-1 mt-2">
            <span className="text-xs font-medium" style={{ color: C.textSecondary }}>Confidence:</span>
            <span className="text-sm font-bold" style={{ color: C.green }}>{(subtype.confidence * 100).toFixed(0)}%</span>
          </div>
          {/* Confidence bar */}
          <div className="w-full h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ backgroundColor: C.border }}>
            <div className="h-full rounded-full" style={{ width: `${subtype.confidence * 100}%`, backgroundColor: C.green }} />
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 flex flex-col justify-center gap-2.5">
          <div className="flex items-start gap-2">
            <Info size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.blue }} />
            <div>
              <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Description</span>
              <p className="text-xs mt-0.5" style={{ color: C.text }}>{subtype.description}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Activity size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.purple }} />
            <div>
              <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Cohort Similarity</span>
              <p className="text-xs mt-0.5" style={{ color: C.text }}>
                {subtype.similarCases} similar cases identified in the 30-case development cohort ({((subtype.similarCases / 30) * 100).toFixed(1)}%)
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" style={{ color: C.orange }} />
            <div>
              <span className="text-[10px] font-semibold uppercase" style={{ color: C.muted }}>Dominant Pathways</span>
              <p className="text-xs mt-0.5" style={{ color: C.text }}>
                {subtype.dominantPathways}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── DEG Table ───────────────────────────────────────────
type SortKey = keyof DEG;
type SortDir = 'asc' | 'desc';

interface DEGTableProps {
  selectedCase: string;
}

const DEGTable: React.FC<DEGTableProps> = ({ selectedCase }) => {
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const degs = ARCHETYPE_DATA[archetypeId].degs;
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = useMemo(() => {
    const arr = [...degs];
    arr.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return arr;
  }, [degs, sortKey, sortDir]);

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

// ── Main Dashboard Component ────────────────────────────
const TranscriptomicDashboard: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState('LUNGEX-0001');
  const archetypeId = CASE_ARCHETYPE[selectedCase] || 'A';
  const degs = ARCHETYPE_DATA[archetypeId].degs;

  const upregulated = degs.filter(g => g.log2FC > 0).length;
  const downregulated = degs.filter(g => g.log2FC < 0).length;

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
            {degs.length} DEGs Total
          </span>
        </div>
      </div>

      {/* Patient Selector */}
      <PatientSelector selectedId={selectedCase} onSelect={setSelectedCase} />

      {/* QC Metrics */}
      <QCMetricsBar selectedCase={selectedCase} />

      {/* Volcano + Heatmap */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3">
          <VolcanoPlot selectedCase={selectedCase} />
        </div>
        <div className="xl:col-span-2">
          <ExpressionHeatmap selectedCase={selectedCase} />
        </div>
      </div>

      {/* Pathway Activation + Molecular Subtype */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <PathwayActivationPanel selectedCase={selectedCase} />
        </div>
        <div className="xl:col-span-1">
          <MolecularSubtypePanel selectedCase={selectedCase} />
        </div>
      </div>

      {/* DEG Table */}
      <DEGTable selectedCase={selectedCase} />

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
