import { useState } from 'react';
import {
  FileText,
  Download,
  Send,
  Printer,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Microscope,
  Dna,
  Brain,
  Pill,
  Activity,
  Eye,
  FlaskConical,
  BarChart3,
  Fingerprint,
  FileCheck,
} from 'lucide-react';

// ══════════════════════════════════════════════════════════════════
// HARDCODED REAL DATA FROM JSON FILES
// ══════════════════════════════════════════════════════════════════

interface PatientCase {
  caseId: string;
  reportId: string;
  pathologyRef: string;
  status: string;
  patientRef: string;
  patientDisplay: string;
  specimen: string;
  specimenType: string;
  bodysite: string;
  collectionMethod: string;
  processing: string;
  effectiveDate: string;
  issuedDate: string;
  performerOrg: string;
  performerDoc: string;
  resultsInterpreter: string;
  conclusion: string;
  histologyType: string;
  histologySnomed: string;
  grade: string;
  gradeSnomed: string;
  stage: string;
  smokingStatus: string;
  morphology: {
    glandularDifferentiation: number;
    mucinProduction: number;
    nuclearPleomorphism: number;
  };
  molecular: {
    egfr: {
      status: string;
      mutationType: string | null;
      ctValue: number | null;
      vafPct: number | null;
      callQuality: string;
      hgvs: string | null;
    };
    stk11: {
      status: string;
      mutationType: string | null;
      ctValue: number | null;
      vafPct: number | null;
      callQuality: string;
      hgvs: string | null;
    };
    tp53: {
      status: string;
      mutationType: string | null;
      ctValue: number | null;
      vafPct: number | null;
      callQuality: string;
      hgvs: string | null;
    };
  };
  transcriptomics: {
    totalReads: number;
    mappedReadsPct: number;
    uniqueGenes: number;
    topDEGs: {
      gene: string;
      log2FC: number;
      adjPValue: string;
      baselineExpr: number;
      tumorExpr: number;
      pathway: string;
    }[];
    pathwayActivation: {
      pathway: string;
      status: string;
      score: number;
      keyGenes: string[];
      interpretation: string;
    }[];
    molecularSubtype: string;
    subtypeConfidence: number;
    subtypeDescription: string;
  };
  aiPredictions: {
    histology: {
      predicted: string;
      confidence: number;
      top3: { cls: string; prob: number }[];
      correct: boolean;
    };
    grade: {
      predicted: string;
      confidence: number;
      distribution: Record<string, number>;
      correct: boolean;
    };
    molecular: {
      egfrPredicted: string;
      egfrConfidence: number;
      stk11Predicted: string;
      stk11Confidence: number;
      tp53Predicted: string;
      tp53Confidence: number;
    };
    multimodalScore: number;
    bayesian: {
      mean: number;
      lower95: number;
      upper95: number;
      entropy: number;
    };
  };
  xai: {
    gradcam: {
      description: string;
      regions: {
        region: string;
        intensity: number;
        feature: string;
        significance: string;
      }[];
      regionsIgnored: string;
    };
    shapTop: {
      feature: string;
      shapValue: number;
      featureValue: number;
      direction: string;
      interpretation: string;
    }[];
    attentionEntropy: number;
    clinicalNarrative: string;
    confidenceFactors: {
      stronglySupporting: string[];
      moderatelySupporting: string[];
    };
  };
  therapyRecommendations: {
    drug: string;
    target: string;
    line: string;
    guideline: string;
    evidence: string;
    note: string;
  }[];
}

const CASES: PatientCase[] = [
  {
    caseId: 'LUNGEX-0001',
    reportId: 'LUNGEX-DIAG-0001',
    pathologyRef: 'MED-PATH-2026-08421',
    status: 'final',
    patientRef: 'Patient/patient-0001',
    patientDisplay: 'Patient LUNGEX-0001',
    specimen: 'Right upper lobe lung biopsy',
    specimenType: 'Lung tissue specimen',
    bodysite: 'Right upper lobe of lung',
    collectionMethod: 'Biopsy',
    processing: 'Formalin fixation and paraffin embedding (FFPE)',
    effectiveDate: '2025-11-15',
    issuedDate: '2025-11-16',
    performerOrg: 'Qualipat, Bucharest',
    performerDoc: 'Pathologist PAT-001 (Senior Pathologist)',
    resultsInterpreter: 'LUNGEX AI Clinical Review Team',
    conclusion:
      'Lung specimen (biopsy, right upper lobe) shows adenocarcinoma with glandular differentiation and mucin production. Nuclear features including pleomorphism and increased chromatin density support grade 2 (intermediate) differentiation. Invasion into pleural tissues noted, consistent with clinical stage IIB. Immunohistochemistry panel and molecular testing results confirm EGFR exon 19 deletion with wild-type STK11 and wild-type TP53. Transcriptomic profiling demonstrates EGFR/MAPK pathway activation. AI platform analysis (confidence 94.7%) supports adenocarcinoma classification with grade 2 assessment.',
    histologyType: 'Adenocarcinoma of lung',
    histologySnomed: '312453004',
    grade: 'G2 (moderate differentiation)',
    gradeSnomed: '369798001',
    stage: 'IIB',
    smokingStatus: 'Former smoker',
    morphology: {
      glandularDifferentiation: 0.74,
      mucinProduction: 0.58,
      nuclearPleomorphism: 0.72,
    },
    molecular: {
      egfr: {
        status: 'Mutation',
        mutationType: 'exon19_deletion',
        ctValue: 22.5,
        vafPct: 42.3,
        callQuality: 'high',
        hgvs: 'c.2235_2249del15 / p.E746_A750del',
      },
      stk11: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
      tp53: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
    },
    transcriptomics: {
      totalReads: 48300000,
      mappedReadsPct: 92.3,
      uniqueGenes: 18923,
      topDEGs: [
        { gene: 'EGFR', log2FC: 4.8, adjPValue: '1.2e-44', baselineExpr: 120.5, tumorExpr: 1890.3, pathway: 'EGFR/MAPK signaling' },
        { gene: 'KRAS', log2FC: 2.3, adjPValue: '4.5e-31', baselineExpr: 45.2, tumorExpr: 189.5, pathway: 'EGFR/MAPK signaling' },
        { gene: 'ERBB2', log2FC: 1.9, adjPValue: '5.6e-27', baselineExpr: 28.3, tumorExpr: 121.6, pathway: 'HER2/PI3K signaling' },
        { gene: 'PIK3CA', log2FC: 2.1, adjPValue: '1.8e-33', baselineExpr: 52.8, tumorExpr: 235.2, pathway: 'PI3K/AKT signaling' },
        { gene: 'AKT1', log2FC: 1.8, adjPValue: '3.2e-25', baselineExpr: 78.4, tumorExpr: 312.5, pathway: 'PI3K/AKT signaling' },
        { gene: 'CCND1', log2FC: 3.2, adjPValue: '3.5e-37', baselineExpr: 35.2, tumorExpr: 580.4, pathway: 'Cell cycle (G1/S)' },
        { gene: 'CDK4', log2FC: 2.5, adjPValue: '1.7e-31', baselineExpr: 42.1, tumorExpr: 288.3, pathway: 'Cell cycle regulation' },
        { gene: 'RB1', log2FC: -1.5, adjPValue: '7.8e-21', baselineExpr: 125.6, tumorExpr: 47.3, pathway: 'p53 pathway' },
        { gene: 'TP53', log2FC: -0.8, adjPValue: '2.8e-17', baselineExpr: 98.4, tumorExpr: 52.1, pathway: 'p53 pathway' },
        { gene: 'VEGFA', log2FC: 3.5, adjPValue: '1.3e-38', baselineExpr: 22.8, tumorExpr: 538.4, pathway: 'Angiogenesis' },
      ],
      pathwayActivation: [
        { pathway: 'EGFR/MAPK', status: 'Highly activated', score: 0.92, keyGenes: ['EGFR', 'KRAS', 'RAF1', 'ERK1', 'ERK2'], interpretation: 'Strong EGFR-driven MAPK pathway activation consistent with EGFR mutation status' },
        { pathway: 'PI3K/AKT', status: 'Activated', score: 0.78, keyGenes: ['PIK3CA', 'AKT1', 'PTEN', 'GSK3B'], interpretation: 'Moderate PI3K/AKT pathway activation' },
        { pathway: 'Cell Cycle', status: 'Highly activated', score: 0.88, keyGenes: ['CCND1', 'CDK4', 'CCNE1', 'CDK2'], interpretation: 'Strong cell cycle progression with G1/S transition activation' },
        { pathway: 'Angiogenesis', status: 'Activated', score: 0.82, keyGenes: ['VEGFA', 'HIF1A', 'ANGPT2', 'FLT1'], interpretation: 'Robust vascularization signals' },
        { pathway: 'Wnt/Beta-catenin', status: 'Activated', score: 0.65, keyGenes: ['CTNNB1', 'TCF4', 'WNT3', 'LEF1'], interpretation: 'Wnt/Beta-catenin signaling moderately activated' },
        { pathway: 'p53', status: 'Partially inactivated', score: 0.35, keyGenes: ['TP53', 'RB1', 'MDM2', 'CDKN1A'], interpretation: 'p53-mediated checkpoint reduced but not completely absent' },
      ],
      molecularSubtype: 'TRACERx_C1',
      subtypeConfidence: 0.91,
      subtypeDescription: 'EGFR-mutant adeno with high MAPK/PI3K co-activation, elevated proliferation',
    },
    aiPredictions: {
      histology: {
        predicted: 'Adenocarcinoma',
        confidence: 0.947,
        top3: [
          { cls: 'Adenocarcinoma', prob: 0.947 },
          { cls: 'NSCLC-NOS', prob: 0.038 },
          { cls: 'Squamous', prob: 0.015 },
        ],
        correct: true,
      },
      grade: {
        predicted: 'G2',
        confidence: 0.892,
        distribution: { G1: 0.062, G2: 0.892, G3: 0.046 },
        correct: true,
      },
      molecular: {
        egfrPredicted: 'Mutation',
        egfrConfidence: 0.913,
        stk11Predicted: 'Wildtype',
        stk11Confidence: 0.887,
        tp53Predicted: 'Wildtype',
        tp53Confidence: 0.921,
      },
      multimodalScore: 0.920,
      bayesian: {
        mean: 0.913,
        lower95: 0.842,
        upper95: 0.968,
        entropy: 0.285,
      },
    },
    xai: {
      gradcam: {
        description:
          'Activation concentrated in three regions: (1) pleural margin with cuboidal epithelium (high intensity, 85% max), (2) glandular structures with mucin (78% max), (3) areas of nuclear pleomorphism at 700x magnification (72% max). Minimal activation in stromal regions (<15%) indicating model focuses on tumor epithelium.',
        regions: [
          { region: 'Pleural invasion zone', intensity: 0.85, feature: 'Cuboidal cells with high nucleus-to-cytoplasm ratio', significance: 'Invasion pattern supports adenocarcinoma diagnosis' },
          { region: 'Mucin-secreting glands', intensity: 0.78, feature: 'Extracellular mucin production', significance: 'Characteristic of adenocarcinoma differentiation' },
          { region: 'Nuclear pleomorphism zone', intensity: 0.72, feature: 'Variable nuclear sizes, hyperchromatic nuclei', significance: 'Indicates malignancy and intermediate grade' },
        ],
        regionsIgnored: 'Necrotic areas, lymphocyte infiltration, fibrous stroma (<15% activation)',
      },
      shapTop: [
        { feature: 'Nuclear size variation', shapValue: 0.284, featureValue: 0.72, direction: 'positive', interpretation: 'High nuclear size variation strongly pushes toward adenocarcinoma classification' },
        { feature: 'Chromatin condensation', shapValue: 0.156, featureValue: 0.68, direction: 'positive', interpretation: 'Condensed chromatin pattern supports malignant phenotype' },
        { feature: 'Nucleolar prominence', shapValue: 0.124, featureValue: 0.65, direction: 'positive', interpretation: 'Prominent nucleoli indicate active transcription, consistent with EGFR+ status' },
        { feature: 'Glandular formation', shapValue: 0.118, featureValue: 0.74, direction: 'positive', interpretation: 'Clear glandular architecture is pathognomonic for adenocarcinoma' },
        { feature: 'Mucin staining intensity', shapValue: 0.089, featureValue: 0.58, direction: 'positive', interpretation: 'Mucin presence strengthens adenocarcinoma diagnosis' },
        { feature: 'Mitotic figure density', shapValue: 0.062, featureValue: 0.45, direction: 'positive', interpretation: 'Moderate mitotic activity supports G2 grading' },
      ],
      attentionEntropy: 1.24,
      clinicalNarrative:
        'This 67-year-old male with a history of smoking presents with a stage IIB adenocarcinoma showing classic morphology: well-formed glandular structures with mucin production, moderately pleomorphic nuclei consistent with grade 2 differentiation, and invasion into pleural tissue. The AI model identifies adenocarcinoma with 94.7% confidence based primarily on glandular architecture (74% importance) and nuclear features (43% cumulative importance). Molecular testing reveals EGFR exon 19 deletion with wild-type STK11 and wild-type TP53, consistent with the transcriptomic signature showing strong EGFR/MAPK pathway activation. The model appropriately synthesizes histological, molecular, and transcriptomic evidence to support the diagnostic impression.',
      confidenceFactors: {
        stronglySupporting: ['Glandular differentiation', 'Mucin production', 'Cuboidal epithelium', 'EGFR pathway activation'],
        moderatelySupporting: ['Nuclear pleomorphism', 'Mitotic activity', 'Invasion pattern'],
      },
    },
    therapyRecommendations: [
      {
        drug: 'Osimertinib (Tagrisso)',
        target: 'EGFR exon 19 deletion',
        line: 'Prima linie',
        guideline: 'ESMO Clinical Practice Guidelines 2024, NCCN NSCLC v4.2024',
        evidence: 'Nivel 1A - FLAURA trial (OS benefit vs. erlotinib/gefitinib)',
        note: 'Doza recomandata: 80 mg/zi oral. Monitorizare: EKG (QTc), functie hepatica, pneumonita.',
      },
      {
        drug: 'Erlotinib (Tarceva)',
        target: 'EGFR exon 19 deletion',
        line: 'Alternativa prima linie',
        guideline: 'ESMO 2024, NCCN v4.2024',
        evidence: 'Nivel 1A - EURTAC trial',
        note: 'Alternativa la osimertinib daca nu este disponibil. Doza: 150 mg/zi oral.',
      },
    ],
  },
  {
    caseId: 'LUNGEX-0002',
    reportId: 'LUNGEX-DIAG-0002',
    pathologyRef: 'MED-PATH-2026-09153',
    status: 'final',
    patientRef: 'Patient/patient-0002',
    patientDisplay: 'Patient LUNGEX-0002',
    specimen: 'Left lower lobe lung biopsy',
    specimenType: 'Lung tissue specimen',
    bodysite: 'Left lower lobe of lung',
    collectionMethod: 'Biopsy',
    processing: 'Formalin fixation and paraffin embedding (FFPE)',
    effectiveDate: '2025-11-12',
    issuedDate: '2025-11-13',
    performerOrg: 'Qualipat, Cluj-Napoca',
    performerDoc: 'Pathologist PAT-002 (Pathologist)',
    resultsInterpreter: 'LUNGEX AI Clinical Review Team',
    conclusion:
      'Lung specimen shows squamous cell carcinoma with well-developed keratinized nests, prominent intercellular bridging, and areas of dyskeratosis. Nuclear features show moderate pleomorphism consistent with grade 2 differentiation. Invasion into adjacent respiratory mucosa and vascular invasion noted. Molecular testing reveals STK11 p.Q100* nonsense mutation (loss of function) and TP53 p.R248W missense mutation; EGFR wild-type. AI analysis (confidence 89.1%) supports squamous cell carcinoma classification.',
    histologyType: 'Squamous cell carcinoma of lung',
    histologySnomed: '254632001',
    grade: 'G2 (moderate differentiation)',
    gradeSnomed: '369798001',
    stage: 'IIIA',
    smokingStatus: 'Current smoker',
    morphology: {
      glandularDifferentiation: 0.08,
      mucinProduction: 0.05,
      nuclearPleomorphism: 0.68,
    },
    molecular: {
      egfr: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
      stk11: {
        status: 'Mutation',
        mutationType: 'Nonsense (p.Q100*)',
        ctValue: 24.1,
        vafPct: 38.7,
        callQuality: 'high',
        hgvs: 'c.298C>T / p.Gln100Ter',
      },
      tp53: {
        status: 'Mutation',
        mutationType: 'Missense (p.R248W)',
        ctValue: 23.8,
        vafPct: 45.2,
        callQuality: 'high',
        hgvs: 'c.742C>T / p.Arg248Trp',
      },
    },
    transcriptomics: {
      totalReads: 42100000,
      mappedReadsPct: 91.8,
      uniqueGenes: 17856,
      topDEGs: [
        { gene: 'KRAS', log2FC: 3.8, adjPValue: '2.1e-40', baselineExpr: 45.2, tumorExpr: 620.1, pathway: 'MAPK signaling' },
        { gene: 'TP63', log2FC: 4.2, adjPValue: '1.5e-42', baselineExpr: 18.3, tumorExpr: 345.6, pathway: 'Squamous differentiation' },
        { gene: 'SOX2', log2FC: 3.5, adjPValue: '3.8e-38', baselineExpr: 12.1, tumorExpr: 198.4, pathway: 'Transcription regulation' },
        { gene: 'PIK3CA', log2FC: 2.4, adjPValue: '2.3e-33', baselineExpr: 52.8, tumorExpr: 278.5, pathway: 'PI3K/AKT signaling' },
        { gene: 'CCND1', log2FC: 2.9, adjPValue: '4.1e-36', baselineExpr: 35.2, tumorExpr: 412.3, pathway: 'Cell cycle (G1/S)' },
        { gene: 'CDKN2A', log2FC: -2.8, adjPValue: '1.2e-35', baselineExpr: 145.2, tumorExpr: 21.3, pathway: 'Cell cycle inhibition' },
        { gene: 'FGFR1', log2FC: 2.1, adjPValue: '5.6e-30', baselineExpr: 38.4, tumorExpr: 165.2, pathway: 'FGF signaling' },
        { gene: 'VEGFA', log2FC: 3.1, adjPValue: '2.8e-37', baselineExpr: 22.8, tumorExpr: 456.7, pathway: 'Angiogenesis' },
        { gene: 'MYC', log2FC: 2.6, adjPValue: '3.4e-34', baselineExpr: 28.6, tumorExpr: 389.2, pathway: 'Oncogenic drivers' },
        { gene: 'NFE2L2', log2FC: 1.8, adjPValue: '7.2e-28', baselineExpr: 62.1, tumorExpr: 218.5, pathway: 'Oxidative stress response' },
      ],
      pathwayActivation: [
        { pathway: 'MAPK', status: 'Highly activated', score: 0.87, keyGenes: ['KRAS', 'RAF1', 'MEK1', 'ERK2'], interpretation: 'KRAS-driven MAPK pathway activation' },
        { pathway: 'Squamous Differentiation', status: 'Highly activated', score: 0.91, keyGenes: ['TP63', 'SOX2', 'KRT5', 'KRT14'], interpretation: 'Strong squamous differentiation signature' },
        { pathway: 'PI3K/AKT', status: 'Activated', score: 0.72, keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Moderate PI3K/AKT pathway activation' },
        { pathway: 'Cell Cycle', status: 'Highly activated', score: 0.85, keyGenes: ['CCND1', 'CDK4', 'CCNE1'], interpretation: 'Active cell cycle progression' },
        { pathway: 'Angiogenesis', status: 'Activated', score: 0.79, keyGenes: ['VEGFA', 'HIF1A', 'ANGPT2'], interpretation: 'Active vascularization' },
        { pathway: 'p53', status: 'Inactivated', score: 0.22, keyGenes: ['TP53', 'CDKN2A', 'MDM2'], interpretation: 'p53 pathway substantially inactivated' },
      ],
      molecularSubtype: 'SCC_STK11_TP53_C2',
      subtypeConfidence: 0.86,
      subtypeDescription: 'STK11/TP53 co-mutated squamous with LKB1-AMPK loss, high MAPK activation and squamous differentiation signature',
    },
    aiPredictions: {
      histology: {
        predicted: 'Squamous cell carcinoma',
        confidence: 0.891,
        top3: [
          { cls: 'Squamous', prob: 0.891 },
          { cls: 'Adenocarcinoma', prob: 0.084 },
          { cls: 'NSCLC-NOS', prob: 0.025 },
        ],
        correct: true,
      },
      grade: {
        predicted: 'G2',
        confidence: 0.754,
        distribution: { G1: 0.108, G2: 0.754, G3: 0.138 },
        correct: true,
      },
      molecular: {
        egfrPredicted: 'Wildtype',
        egfrConfidence: 0.878,
        stk11Predicted: 'Mutation',
        stk11Confidence: 0.905,
        tp53Predicted: 'Mutation',
        tp53Confidence: 0.912,
      },
      multimodalScore: 0.886,
      bayesian: {
        mean: 0.878,
        lower95: 0.801,
        upper95: 0.941,
        entropy: 0.542,
      },
    },
    xai: {
      gradcam: {
        description:
          'High activation (80-91%) in keratinized nests with intercellular bridging, keratin pearl formation regions. Moderate activation (55-70%) in areas of single-cell keratinization and dyskeratosis.',
        regions: [
          { region: 'Keratin pearl formations', intensity: 0.89, feature: 'Whorled keratin deposition, onion-skin appearance', significance: 'Highly specific for squamous cell carcinoma' },
          { region: 'Intercellular bridging', intensity: 0.84, feature: 'Prominent desmosomes, cellular interconnections', significance: 'Pathognomonic for squamous differentiation' },
          { region: 'Cytoplasmic eosinophilia', intensity: 0.67, feature: 'Abundant pink cytoplasm, keratinized cells', significance: 'Indicates mature squamous differentiation' },
        ],
        regionsIgnored: 'Lymphocyte-rich zones and smooth muscle invasion (<20% activation)',
      },
      shapTop: [
        { feature: 'Keratin pearl density', shapValue: 0.312, featureValue: 0.81, direction: 'positive', interpretation: 'Keratin pearl formation is the strongest indicator of squamous histology' },
        { feature: 'Intercellular bridging', shapValue: 0.201, featureValue: 0.76, direction: 'positive', interpretation: 'Desmoplastic connections strongly support squamous diagnosis' },
        { feature: 'Cytoplasmic eosinophilia', shapValue: 0.173, featureValue: 0.72, direction: 'positive', interpretation: 'Pink, keratinized cytoplasm is typical of squamous cells' },
        { feature: 'Dyskeratosis degree', shapValue: 0.104, featureValue: 0.58, direction: 'positive', interpretation: 'Individual cell keratinization supports squamous phenotype' },
        { feature: 'STK11/TP53 co-mutation signature', shapValue: 0.067, featureValue: 0.78, direction: 'positive', interpretation: 'STK11 loss-of-function and TP53 missense mutation align with aggressive squamous phenotype' },
      ],
      attentionEntropy: 1.67,
      clinicalNarrative:
        'This 72-year-old male with active smoking history presents with a stage IIIA squamous cell carcinoma of the lung. The specimen shows classic keratinized nest architecture with prominent keratin pearl formation, intercellular bridging, and areas of single-cell keratinization (dyskeratosis). AI analysis achieves 89.1% confidence in squamous classification, with keratin pearl density (31% importance) and intercellular bridging (20% importance) as the primary diagnostic features. Molecular testing reveals STK11 p.Q100* nonsense mutation (loss of function) and TP53 p.R248W missense mutation, consistent with the high frequency of TP53 mutations in squamous lung cancers.',
      confidenceFactors: {
        stronglySupporting: ['Keratin pearl formation', 'Intercellular bridging', 'Cytoplasmic eosinophilia', 'STK11/TP53 co-mutation'],
        moderatelySupporting: ['Dyskeratosis', 'Invasion pattern', 'Vascular invasion'],
      },
    },
    therapyRecommendations: [
      {
        drug: 'Pembrolizumab (Keytruda) + Chimioterapie',
        target: 'STK11/TP53 co-mutatie - imunoterapie cu precautie',
        line: 'Prima linie',
        guideline: 'ESMO 2024, NCCN NSCLC v4.2024',
        evidence: 'Nivel 1A - KEYNOTE-789 trial. Nota: mutatia STK11 poate reduce raspunsul la imunoterapie.',
        note: 'Doza recomandata: Pembrolizumab 200 mg IV q3w + Carboplatin/Pemetrexed. Monitorizare: functie hepatica, tiroidiana, pneumonita. STK11 loss asociata cu rezistenta la anti-PD-1.',
      },
      {
        drug: 'Docetaxel + Ramucirumab',
        target: 'Linia a doua - SCC cu TP53/STK11 co-mutatie',
        line: 'A doua linie',
        guideline: 'ESMO 2024, NCCN NSCLC v4.2024',
        evidence: 'Nivel 1B - REVEL trial',
        note: 'Alternativa linia a doua. Docetaxel 75 mg/m2 + Ramucirumab 10 mg/kg IV q3w.',
      },
    ],
  },
  {
    caseId: 'LUNGEX-0006',
    reportId: 'LUNGEX-DIAG-0003',
    pathologyRef: 'MED-PATH-2026-10201',
    status: 'final',
    patientRef: 'Patient/patient-0006',
    patientDisplay: 'Patient LUNGEX-0006',
    specimen: 'Right upper lobe lung biopsy',
    specimenType: 'Lung tissue specimen',
    bodysite: 'Right upper lobe of lung',
    collectionMethod: 'Biopsy',
    processing: 'Formalin fixation and paraffin embedding (FFPE)',
    effectiveDate: '2025-11-20',
    issuedDate: '2025-11-21',
    performerOrg: 'Qualipat, Timisoara',
    performerDoc: 'Pathologist PAT-003 (Pathologist)',
    resultsInterpreter: 'LUNGEX AI Clinical Review Team',
    conclusion:
      'Lung biopsy (right upper lobe) demonstrates well-differentiated adenocarcinoma with prominent glandular structures, abundant intracellular mucin, and uniform cuboidal epithelium. Minimal nuclear pleomorphism and low mitotic activity (1 per 10 hpf) support grade 1 (low-grade) differentiation. Molecular testing reveals EGFR wild-type, STK11 wild-type, and TP53 wild-type. Transcriptomic analysis shows intact p53 pathway and preserved LKB1-AMPK signaling. AI platform strongly supports adenocarcinoma classification (confidence 93.4%) with G1 grading. Clinical impression: Early-stage adenocarcinoma in never-smoking female with favorable molecular profile (triple wild-type STK11/TP53/EGFR).',
    histologyType: 'Adenocarcinoma of lung',
    histologySnomed: '312453004',
    grade: 'G1 (well differentiated)',
    gradeSnomed: '369797006',
    stage: 'IA',
    smokingStatus: 'Never smoker',
    morphology: {
      glandularDifferentiation: 0.88,
      mucinProduction: 0.72,
      nuclearPleomorphism: 0.25,
    },
    molecular: {
      egfr: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
      stk11: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
      tp53: {
        status: 'Wildtype',
        mutationType: null,
        ctValue: null,
        vafPct: null,
        callQuality: 'high',
        hgvs: null,
      },
    },
    transcriptomics: {
      totalReads: 45800000,
      mappedReadsPct: 93.1,
      uniqueGenes: 19245,
      topDEGs: [
        { gene: 'ALK', log2FC: 5.2, adjPValue: '3.1e-48', baselineExpr: 8.2, tumorExpr: 312.5, pathway: 'ALK signaling' },
        { gene: 'EML4', log2FC: 3.1, adjPValue: '2.4e-36', baselineExpr: 45.3, tumorExpr: 378.2, pathway: 'ALK fusion partner' },
        { gene: 'PIK3CA', log2FC: 1.8, adjPValue: '4.2e-28', baselineExpr: 52.8, tumorExpr: 198.3, pathway: 'PI3K/AKT signaling' },
        { gene: 'AKT1', log2FC: 1.5, adjPValue: '6.8e-24', baselineExpr: 78.4, tumorExpr: 245.6, pathway: 'PI3K/AKT signaling' },
        { gene: 'STAT3', log2FC: 2.4, adjPValue: '1.9e-33', baselineExpr: 38.5, tumorExpr: 268.1, pathway: 'JAK-STAT signaling' },
        { gene: 'CCND1', log2FC: 2.1, adjPValue: '5.5e-30', baselineExpr: 35.2, tumorExpr: 198.4, pathway: 'Cell cycle (G1/S)' },
        { gene: 'NKX2-1', log2FC: 3.8, adjPValue: '1.2e-41', baselineExpr: 22.1, tumorExpr: 345.8, pathway: 'Lung lineage' },
        { gene: 'MUC1', log2FC: 2.6, adjPValue: '3.8e-34', baselineExpr: 28.4, tumorExpr: 215.3, pathway: 'Mucin production' },
        { gene: 'VEGFA', log2FC: 2.2, adjPValue: '7.1e-31', baselineExpr: 22.8, tumorExpr: 198.5, pathway: 'Angiogenesis' },
        { gene: 'TP53', log2FC: -0.4, adjPValue: '3.5e-12', baselineExpr: 98.4, tumorExpr: 78.2, pathway: 'p53 pathway' },
      ],
      pathwayActivation: [
        { pathway: 'ALK Signaling', status: 'Highly activated', score: 0.94, keyGenes: ['ALK', 'EML4', 'STAT3', 'JAK2'], interpretation: 'Strong ALK-driven signaling consistent with EML4-ALK fusion' },
        { pathway: 'PI3K/AKT', status: 'Activated', score: 0.71, keyGenes: ['PIK3CA', 'AKT1', 'PTEN'], interpretation: 'Moderate downstream PI3K activation via ALK' },
        { pathway: 'JAK-STAT', status: 'Activated', score: 0.78, keyGenes: ['STAT3', 'JAK2', 'SOCS1'], interpretation: 'STAT3 activation via ALK signaling' },
        { pathway: 'Cell Cycle', status: 'Moderately activated', score: 0.62, keyGenes: ['CCND1', 'CDK4'], interpretation: 'Moderate cell cycle progression' },
        { pathway: 'Angiogenesis', status: 'Activated', score: 0.68, keyGenes: ['VEGFA', 'HIF1A'], interpretation: 'Moderate vascularization' },
        { pathway: 'p53', status: 'Intact', score: 0.72, keyGenes: ['TP53', 'RB1', 'CDKN1A'], interpretation: 'p53 pathway largely preserved' },
      ],
      molecularSubtype: 'Adeno_WT_C3',
      subtypeConfidence: 0.93,
      subtypeDescription: 'Triple wild-type (EGFR/STK11/TP53) adenocarcinoma with intact tumor suppressor pathways, favorable prognosis profile',
    },
    aiPredictions: {
      histology: {
        predicted: 'Adenocarcinoma',
        confidence: 0.934,
        top3: [
          { cls: 'Adenocarcinoma', prob: 0.934 },
          { cls: 'NSCLC-NOS', prob: 0.048 },
          { cls: 'Squamous', prob: 0.018 },
        ],
        correct: true,
      },
      grade: {
        predicted: 'G1',
        confidence: 0.915,
        distribution: { G1: 0.915, G2: 0.072, G3: 0.013 },
        correct: true,
      },
      molecular: {
        egfrPredicted: 'Wildtype',
        egfrConfidence: 0.901,
        stk11Predicted: 'Wildtype',
        stk11Confidence: 0.912,
        tp53Predicted: 'Wildtype',
        tp53Confidence: 0.923,
      },
      multimodalScore: 0.925,
      bayesian: {
        mean: 0.925,
        lower95: 0.862,
        upper95: 0.975,
        entropy: 0.198,
      },
    },
    xai: {
      gradcam: {
        description:
          'High activation (76-89%) in well-formed small glandular structures with cuboidal lining, minimal nuclear pleomorphism. Moderate activation (62-74%) in areas of mucinous differentiation. Very low activation in inflammatory cell zones (<8%).',
        regions: [
          { region: 'Small acinar structures', intensity: 0.89, feature: 'Uniform epithelial lining with cuboidal cells', significance: 'Well-differentiated adenocarcinoma morphology' },
          { region: 'Mucinous differentiation', intensity: 0.74, feature: 'Abundant intracellular and extracellular mucin', significance: 'Confirms adenocarcinoma' },
          { region: 'Sharp demarcation zone', intensity: 0.62, feature: 'Clear boundary from normal lung parenchyma', significance: 'Supports early-stage, non-invasive pattern' },
        ],
        regionsIgnored: 'Inflammatory cell zones (<8% activation)',
      },
      shapTop: [
        { feature: 'Glandular uniformity', shapValue: 0.298, featureValue: 0.88, direction: 'positive', interpretation: 'Uniform glandular structures strongly indicate well-differentiated adenocarcinoma' },
        { feature: 'Mucin production extent', shapValue: 0.267, featureValue: 0.72, direction: 'positive', interpretation: 'Abundant mucin production confirms adenocarcinoma' },
        { feature: 'Nuclear size uniformity', shapValue: 0.198, featureValue: 0.92, direction: 'positive', interpretation: 'Uniform nuclei support G1 grading' },
        { feature: 'TP53/STK11 wildtype signature', shapValue: 0.145, featureValue: 0.94, direction: 'positive', interpretation: 'Intact TP53 and STK11 pathways in transcriptomics support favorable prognosis profile' },
        { feature: 'Mitotic rate (low)', shapValue: -0.082, featureValue: 0.12, direction: 'negative', interpretation: 'Low mitotic rate (1 per 10 hpf) supports low-grade classification' },
      ],
      attentionEntropy: 0.82,
      clinicalNarrative:
        'Early-stage adenocarcinoma (IA) in a never-smoking 55-year-old female. Well-differentiated morphology with abundant mucin production and uniform small glandular architecture indicates G1 grade. Molecular testing reveals wild-type STK11 and wild-type TP53, indicating intact tumor suppressor pathways. The transcriptomic profile confirms preserved p53 pathway signaling and LKB1-AMPK activity. AI model confidently identifies adenocarcinoma (93.4%) with appropriate grade assignment (G1 at 91.5% confidence). This case exemplifies a favorable molecular profile with intact tumor suppressors, supporting consideration for surgical resection and standard adjuvant therapy.',
      confidenceFactors: {
        stronglySupporting: ['Glandular uniformity', 'Mucin production', 'Intact TP53/STK11 pathways', 'Cuboidal epithelium'],
        moderatelySupporting: ['Low mitotic rate', 'Sharp demarcation', 'Nuclear uniformity'],
      },
    },
    therapyRecommendations: [
      {
        drug: 'Rezectie Chirurgicala + Chimioterapie Adjuvanta',
        target: 'Adenocarcinom stadiu IA - profil molecular favorabil (STK11/TP53 wildtype)',
        line: 'Prima linie',
        guideline: 'ESMO Clinical Practice Guidelines 2024, NCCN NSCLC v4.2024',
        evidence: 'Nivel 1A - Rezectie chirurgicala standard pentru stadiu IA',
        note: 'Lobectomie cu disectie ganglionara mediastinala. Prognostic favorabil datorita STK11/TP53 wildtype. Chimioterapie adjuvanta pe baza de cisplatin daca indicata.',
      },
      {
        drug: 'Atezolizumab (Tecentriq) - Adjuvant',
        target: 'Imunoterapie adjuvanta post-rezectie',
        line: 'Adjuvant',
        guideline: 'ESMO 2024, NCCN v4.2024',
        evidence: 'Nivel 1B - IMpower010 trial',
        note: 'Considerare pentru imunoterapie adjuvanta daca PD-L1 >= 1%. Profil STK11 wildtype favorabil pentru raspuns la imunoterapie. Doza: 1200 mg IV q3w x 16 cicluri.',
      },
    ],
  },
];

// ══════════════════════════════════════════════════════════════════
// COMPONENT
// ══════════════════════════════════════════════════════════════════

export default function ClinicalReport() {
  const [selectedCaseId, setSelectedCaseId] = useState(CASES[0].caseId);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);

  const caseData = CASES.find((c) => c.caseId === selectedCaseId) ?? CASES[0];

  const handleGenerate = () => {
    setGenerating(true);
    setReportGenerated(false);
    setTimeout(() => {
      setGenerating(false);
      setReportGenerated(true);
    }, 1800);
  };

  const handleExportPDF = () => {
    alert(`PDF generat cu succes!\n\nFisier: Raport_${caseData.reportId}.pdf`);
  };

  const handleValidation = () => {
    alert('Raportul a fost trimis pentru validare catre echipa clinica.');
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('ro-RO', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const timeStr = now.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="flex flex-col gap-4">
      {/* ── Top Action Bar ── */}
      <div
        className="flex flex-wrap items-center gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
      >
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5" style={{ color: '#0EA5E9' }} />
          <span className="text-base font-bold tracking-wide" style={{ color: '#1E293B' }}>LUNGEX</span>
        </div>
        <div className="h-5 w-px mx-1" style={{ backgroundColor: '#E2E8F0' }} />
        <span className="text-sm font-semibold" style={{ color: '#1E293B' }}>Raport Clinic Integrat</span>

        <div className="flex-1" />

        {/* Patient selector */}
        <div className="relative">
          <select
            value={selectedCaseId}
            onChange={(e) => {
              setSelectedCaseId(e.target.value);
              setReportGenerated(false);
            }}
            className="appearance-none rounded-lg pl-3 pr-8 py-2 text-xs font-medium outline-none cursor-pointer"
            style={{
              backgroundColor: '#F8FAFC',
              color: '#1E293B',
              border: '1px solid #E2E8F0',
            }}
          >
            {CASES.map((c) => (
              <option key={c.caseId} value={c.caseId}>
                {c.caseId} &middot; {c.histologyType.split(' of')[0]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
            style={{ color: '#64748B' }}
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: '#0EA5E9', color: '#FFFFFF' }}
        >
          {generating ? (
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileCheck className="h-3.5 w-3.5" />
          )}
          {generating ? 'Se genereaza...' : 'Genereaza Raport'}
        </button>

        <button
          onClick={handleExportPDF}
          disabled={!reportGenerated}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors hover:bg-white/10 disabled:opacity-30"
          style={{
            border: '1px solid #E2E8F0',
            color: '#1E293B',
          }}
        >
          <Download className="h-3.5 w-3.5" />
          Export PDF
        </button>

        <button
          onClick={handleValidation}
          disabled={!reportGenerated}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors hover:bg-white/10 disabled:opacity-30"
          style={{
            border: '1px solid #E2E8F0',
            color: '#1E293B',
          }}
        >
          <Send className="h-3.5 w-3.5" />
          Trimite pentru Validare
        </button>
      </div>

      {/* ── Empty state ── */}
      {!reportGenerated && !generating && (
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-xl py-24"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <FileText className="h-14 w-14" style={{ color: '#E2E8F0' }} />
          <p className="text-sm" style={{ color: '#64748B' }}>
            Selectati un pacient si apasati &quot;Genereaza Raport&quot;
          </p>
        </div>
      )}

      {/* ── Loading state ── */}
      {generating && (
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-xl py-24"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <Sparkles className="h-10 w-10 animate-spin" style={{ color: '#0EA5E9' }} />
          <p className="text-sm font-medium text-white">Se compileaza raportul clinic integrat...</p>
          <p className="text-xs" style={{ color: '#64748B' }}>
            Agregare date histopatologice, moleculare, transcriptomice si AI
          </p>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════ */}
      {/* REPORT DOCUMENT                                          */}
      {/* ══════════════════════════════════════════════════════════ */}
      {reportGenerated && (
        <>
          <div
            className="rounded-xl overflow-hidden shadow-xl"
            style={{ backgroundColor: '#FFFFFF', color: '#1E293B', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {/* ── Document Header ── */}
            <div
              className="px-8 py-6"
              style={{
                background: 'linear-gradient(135deg, #1E40AF 0%, #1E3A8A 100%)',
                color: '#fff',
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(14,165,233,0.1)' }}
                    >
                      <Activity className="h-5 w-5" style={{ color: '#0EA5E9' }} />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold tracking-wide">
                        LUNGEX - Raport Diagnostic Integrat
                      </h1>
                      <p className="text-xs opacity-70 mt-0.5">
                        Platforma de Oncologie de Precizie | Raport Clinic Multimodal
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs space-y-1">
                  <div className="flex items-center justify-end gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor:
                          caseData.status === 'final'
                            ? 'rgba(34,197,94,0.2)'
                            : 'rgba(251,191,36,0.2)',
                        color: caseData.status === 'final' ? '#16A34A' : '#D97706',
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {caseData.status === 'final' ? 'FINAL' : 'DRAFT'}
                    </span>
                  </div>
                  <p className="opacity-80 font-mono">{caseData.reportId}</p>
                  <p className="opacity-60">Ref. Patologie: {caseData.pathologyRef}</p>
                  <p className="opacity-60">Emis: {caseData.issuedDate}</p>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 space-y-8">
              {/* ═══════════════════════════════════════════════════ */}
              {/* 1. DATE PACIENT                                    */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={User} number="1" title="Date Pacient si Specimen">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
                  <DataField label="ID Pacient" value={caseData.caseId} />
                  <DataField label="Referinta FHIR" value={caseData.patientRef} />
                  <DataField label="Status Fumator" value={caseData.smokingStatus} />
                  <DataField label="Data Recoltarii" value={caseData.effectiveDate} />
                  <DataField label="Specimen" value={caseData.specimen} />
                  <DataField label="Localizare" value={caseData.bodysite} />
                  <DataField label="Metoda Recoltare" value={caseData.collectionMethod} />
                  <DataField label="Procesare" value={caseData.processing} />
                  <DataField label="Laborator" value={caseData.performerOrg} />
                  <DataField label="Medic Patolog" value={caseData.performerDoc} />
                  <DataField label="Interpretare AI" value={caseData.resultsInterpreter} />
                  <DataField label="Data Emitere Raport" value={caseData.issuedDate} />
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 2. DIAGNOSTIC HISTOPATOLOGIC                       */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={Microscope} number="2" title="Diagnostic Histopatologic">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  <InfoCard label="Tip Histologic" value={caseData.histologyType} accent />
                  <InfoCard label="Grad" value={caseData.grade} />
                  <InfoCard label="Stadiu" value={`Stadiu ${caseData.stage}`} />
                  <InfoCard label="SNOMED CT" value={caseData.histologySnomed} />
                </div>

                {/* Morphology scores */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <MorphologyBar
                    label="Diferentiere glandulara"
                    value={caseData.morphology.glandularDifferentiation}
                  />
                  <MorphologyBar
                    label="Productie mucina"
                    value={caseData.morphology.mucinProduction}
                  />
                  <MorphologyBar
                    label="Pleomorfism nuclear"
                    value={caseData.morphology.nuclearPleomorphism}
                  />
                </div>

                {/* Conclusion text */}
                <div
                  className="rounded-lg px-4 py-3 text-xs leading-relaxed"
                  style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#1E293B' }}
                >
                  <p className="font-semibold text-[10px] uppercase tracking-wider mb-1.5" style={{ color: '#1E40AF' }}>
                    Concluzie Raport Patologic
                  </p>
                  {caseData.conclusion}
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 3. REZULTATE TESTARE MOLECULARA (IDYLLA)           */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={FlaskConical} number="3" title="Rezultate Testare Moleculara (Idylla)">
                <p className="text-[10px] mb-3" style={{ color: '#64748B' }}>
                  Platforma: Biocartis Idylla | Metoda: Digital PCR
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                        <Th>Biomarker</Th>
                        <Th>Status</Th>
                        <Th>Tip Mutatie</Th>
                        <Th align="right">VAF (%)</Th>
                        <Th align="right">Ct</Th>
                        <Th>Calitate</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* EGFR */}
                      <tr style={{ borderBottom: '1px solid #F0F4F8' }}>
                        <Td bold>EGFR</Td>
                        <Td>
                          <StatusBadge status={caseData.molecular.egfr.status} />
                        </Td>
                        <Td>
                          {caseData.molecular.egfr.mutationType ? (
                            <span className="font-mono text-[11px]">
                              {caseData.molecular.egfr.mutationType}
                              {caseData.molecular.egfr.hgvs && (
                                <span className="block text-[9px] mt-0.5" style={{ color: '#64748B' }}>
                                  {caseData.molecular.egfr.hgvs}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span style={{ color: '#64748B' }}>--</span>
                          )}
                        </Td>
                        <TdNum>{caseData.molecular.egfr.vafPct ?? '--'}</TdNum>
                        <TdNum>{caseData.molecular.egfr.ctValue ?? '--'}</TdNum>
                        <Td>
                          <QualityBadge quality={caseData.molecular.egfr.callQuality} />
                        </Td>
                      </tr>
                      {/* STK11 */}
                      <tr style={{ borderBottom: '1px solid #F0F4F8' }}>
                        <Td bold>STK11</Td>
                        <Td>
                          <StatusBadge status={caseData.molecular.stk11.status} />
                        </Td>
                        <Td>
                          {caseData.molecular.stk11.mutationType ? (
                            <span className="font-mono text-[11px]">
                              {caseData.molecular.stk11.mutationType}
                              {caseData.molecular.stk11.hgvs && (
                                <span className="block text-[9px] mt-0.5" style={{ color: '#64748B' }}>
                                  {caseData.molecular.stk11.hgvs}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span style={{ color: '#64748B' }}>--</span>
                          )}
                        </Td>
                        <TdNum>{caseData.molecular.stk11.vafPct ?? '--'}</TdNum>
                        <TdNum>{caseData.molecular.stk11.ctValue ?? '--'}</TdNum>
                        <Td>
                          <QualityBadge quality={caseData.molecular.stk11.callQuality} />
                        </Td>
                      </tr>
                      {/* TP53 */}
                      <tr style={{ borderBottom: '1px solid #F0F4F8' }}>
                        <Td bold>TP53</Td>
                        <Td>
                          <StatusBadge status={caseData.molecular.tp53.status} />
                        </Td>
                        <Td>
                          {caseData.molecular.tp53.mutationType ? (
                            <span className="font-mono text-[11px]">
                              {caseData.molecular.tp53.mutationType}
                              {caseData.molecular.tp53.hgvs && (
                                <span className="block text-[9px] mt-0.5" style={{ color: '#64748B' }}>
                                  {caseData.molecular.tp53.hgvs}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span style={{ color: '#64748B' }}>--</span>
                          )}
                        </Td>
                        <TdNum>{caseData.molecular.tp53.vafPct ?? '--'}</TdNum>
                        <TdNum>{caseData.molecular.tp53.ctValue ?? '--'}</TdNum>
                        <Td>
                          <QualityBadge quality={caseData.molecular.tp53.callQuality} />
                        </Td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 4. PROFIL TRANSCRIPTOMIC MACE-SEQ                  */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={Dna} number="4" title="Profil Transcriptomic MACE-Seq">
                {/* QC metrics */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <MiniMetric label="Total Reads" value={`${(caseData.transcriptomics.totalReads / 1e6).toFixed(1)}M`} />
                  <MiniMetric label="Mapped Reads" value={`${caseData.transcriptomics.mappedReadsPct}%`} />
                  <MiniMetric label="Gene Unice" value={caseData.transcriptomics.uniqueGenes.toLocaleString()} />
                </div>

                {/* Top 10 DEGs */}
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                  Top 10 Gene Diferential Exprimate
                </p>
                <div className="overflow-x-auto mb-5">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                        <Th>Gena</Th>
                        <Th align="right">log2FC</Th>
                        <Th align="right">Adj. p-value</Th>
                        <Th align="right">Expresie Tumorala</Th>
                        <Th>Cale de Semnalizare</Th>
                        <Th>Nivel Expresie</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {caseData.transcriptomics.topDEGs.map((g) => {
                        const maxExpr = Math.max(...caseData.transcriptomics.topDEGs.map((d) => d.tumorExpr));
                        const pct = (g.tumorExpr / maxExpr) * 100;
                        const isUp = g.log2FC > 0;
                        return (
                          <tr key={g.gene} style={{ borderBottom: '1px solid #F0F4F8' }}>
                            <td className="py-2 pr-3 font-bold" style={{ color: '#1E293B' }}>
                              {g.gene}
                            </td>
                            <td
                              className="py-2 pr-3 text-right font-mono"
                              style={{ color: isUp ? '#DC2626' : '#2563EB' }}
                            >
                              {isUp ? '+' : ''}{g.log2FC.toFixed(1)}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono" style={{ color: '#64748B' }}>
                              {g.adjPValue}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono" style={{ color: '#1E293B' }}>
                              {g.tumorExpr.toFixed(1)}
                            </td>
                            <td className="py-2 pr-3">
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px]"
                                style={{ backgroundColor: '#F0F9FF', color: '#1E40AF' }}
                              >
                                {g.pathway}
                              </span>
                            </td>
                            <td className="py-2" style={{ minWidth: 120 }}>
                              <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: '#F0F4F8' }}>
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: isUp ? '#EF4444' : '#3B82F6',
                                  }}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pathway activation summary */}
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                  Activare Cai de Semnalizare
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {caseData.transcriptomics.pathwayActivation.map((pw) => (
                    <PathwayCard key={pw.pathway} pathway={pw} />
                  ))}
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 5. PREDICTII AI MULTIMODALE                        */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={Brain} number="5" title="Predictii AI Multimodale">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                  {/* Histology prediction */}
                  <div className="rounded-lg p-4" style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                      Predictie Histologie
                    </p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold" style={{ color: '#1E293B' }}>
                        {caseData.aiPredictions.histology.predicted}
                      </span>
                      <ConfidenceBadge value={caseData.aiPredictions.histology.confidence} />
                    </div>
                    <div className="space-y-1.5">
                      {caseData.aiPredictions.histology.top3.map((c) => (
                        <div key={c.cls} className="flex items-center gap-2">
                          <span className="text-[10px] w-24 truncate" style={{ color: '#64748B' }}>
                            {c.cls}
                          </span>
                          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E2E8F0' }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${c.prob * 100}%`,
                                backgroundColor: c.prob > 0.5 ? '#1E40AF' : '#64748B',
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-mono w-10 text-right" style={{ color: '#64748B' }}>
                            {(c.prob * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Grade prediction */}
                  <div className="rounded-lg p-4" style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                      Predictie Grad Tumoral
                    </p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold" style={{ color: '#1E293B' }}>
                        {caseData.aiPredictions.grade.predicted}
                      </span>
                      <ConfidenceBadge value={caseData.aiPredictions.grade.confidence} />
                    </div>
                    <div className="space-y-1.5">
                      {Object.entries(caseData.aiPredictions.grade.distribution).map(([grade, prob]) => (
                        <div key={grade} className="flex items-center gap-2">
                          <span className="text-[10px] w-10 font-mono" style={{ color: '#64748B' }}>
                            {grade}
                          </span>
                          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E2E8F0' }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${prob * 100}%`,
                                backgroundColor: prob > 0.5 ? '#1E40AF' : '#64748B',
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-mono w-10 text-right" style={{ color: '#64748B' }}>
                            {(prob * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Molecular predictions */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <PredictionCard
                    label="EGFR"
                    prediction={caseData.aiPredictions.molecular.egfrPredicted}
                    confidence={caseData.aiPredictions.molecular.egfrConfidence}
                  />
                  <PredictionCard
                    label="STK11"
                    prediction={caseData.aiPredictions.molecular.stk11Predicted}
                    confidence={caseData.aiPredictions.molecular.stk11Confidence}
                  />
                  <PredictionCard
                    label="TP53"
                    prediction={caseData.aiPredictions.molecular.tp53Predicted}
                    confidence={caseData.aiPredictions.molecular.tp53Confidence}
                  />
                </div>

                {/* Integration score & Bayesian CI */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <MetricBox
                    label="Scor Integrare Multimodala"
                    value={caseData.aiPredictions.multimodalScore.toFixed(3)}
                    subtext="Late fusion ensemble"
                  />
                  <MetricBox
                    label="Media Bayesiana"
                    value={caseData.aiPredictions.bayesian.mean.toFixed(3)}
                    subtext="95% CI posterior"
                  />
                  <MetricBox
                    label="IC 95% Bayesian"
                    value={`[${caseData.aiPredictions.bayesian.lower95.toFixed(3)}, ${caseData.aiPredictions.bayesian.upper95.toFixed(3)}]`}
                    subtext="Interval de incredere"
                  />
                  <MetricBox
                    label="Entropie Predictiva"
                    value={caseData.aiPredictions.bayesian.entropy.toFixed(3)}
                    subtext={caseData.aiPredictions.bayesian.entropy < 0.5 ? 'Certitudine ridicata' : 'Certitudine moderata'}
                  />
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 6. EXPLICABILITATE AI                               */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={Eye} number="6" title="Explicabilitate AI (XAI)">
                {/* GradCAM summary */}
                <div className="mb-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                    GradCAM++ - Harta de Activare
                  </p>
                  <p className="text-xs leading-relaxed mb-3" style={{ color: '#475569' }}>
                    {caseData.xai.gradcam.description}
                  </p>
                  <div className="space-y-2">
                    {caseData.xai.gradcam.regions.map((r) => (
                      <div
                        key={r.region}
                        className="flex items-center gap-3 rounded-lg px-3 py-2"
                        style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}
                      >
                        <div
                          className="h-8 w-8 rounded flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-white"
                          style={{
                            backgroundColor: `rgba(31,78,121,${r.intensity})`,
                          }}
                        >
                          {Math.round(r.intensity * 100)}%
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold" style={{ color: '#1E293B' }}>
                            {r.region}
                          </p>
                          <p className="text-[10px]" style={{ color: '#64748B' }}>
                            {r.feature}
                          </p>
                        </div>
                        <p className="text-[10px] italic max-w-[200px] text-right" style={{ color: '#64748B' }}>
                          {r.significance}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] mt-2 italic" style={{ color: '#64748B' }}>
                    Regiuni ignorate: {caseData.xai.gradcam.regionsIgnored}
                  </p>
                </div>

                {/* SHAP features */}
                <div className="mb-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#1E40AF' }}>
                    SHAP - Top Trasaturi Contributive
                  </p>
                  <div className="space-y-1.5">
                    {caseData.xai.shapTop.map((s) => {
                      const maxShap = Math.max(...caseData.xai.shapTop.map((x) => Math.abs(x.shapValue)));
                      const pct = (Math.abs(s.shapValue) / maxShap) * 100;
                      const isPositive = s.shapValue > 0;
                      return (
                        <div key={s.feature} className="flex items-center gap-2">
                          <span className="text-[10px] w-40 truncate" style={{ color: '#475569' }}>
                            {s.feature}
                          </span>
                          <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: '#F0F4F8' }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isPositive ? '#1E40AF' : '#EF4444',
                              }}
                            />
                          </div>
                          <span
                            className="text-[10px] font-mono w-12 text-right"
                            style={{ color: isPositive ? '#1E40AF' : '#EF4444' }}
                          >
                            {isPositive ? '+' : ''}{s.shapValue.toFixed(3)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: '#64748B' }}>
                    Entropie atentie transformer: {caseData.xai.attentionEntropy.toFixed(2)} ({caseData.xai.attentionEntropy < 1.5 ? 'atentie focalizata' : 'atentie distribuita'})
                  </p>
                </div>

                {/* Clinical narrative */}
                <div
                  className="rounded-lg px-4 py-3"
                  style={{ backgroundColor: '#F0F9FF', border: '1px solid #93C5FD' }}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: '#1E40AF' }}>
                    Narativ Clinic AI
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: '#1E40AF' }}>
                    {caseData.xai.clinicalNarrative}
                  </p>
                </div>

                {/* Confidence factors */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg px-3 py-2" style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBDC9F' }}>
                    <p className="text-[10px] font-semibold mb-1" style={{ color: '#166534' }}>
                      Factori cu suport puternic
                    </p>
                    <ul className="text-[10px] space-y-0.5" style={{ color: '#15803D' }}>
                      {caseData.xai.confidenceFactors.stronglySupporting.map((f) => (
                        <li key={f} className="flex items-center gap-1">
                          <CheckCircle2 className="h-2.5 w-2.5 flex-shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg px-3 py-2" style={{ backgroundColor: '#FEFCE8', border: '1px solid #FACA15' }}>
                    <p className="text-[10px] font-semibold mb-1" style={{ color: '#92400E' }}>
                      Factori cu suport moderat
                    </p>
                    <ul className="text-[10px] space-y-0.5" style={{ color: '#B45309' }}>
                      {caseData.xai.confidenceFactors.moderatelySupporting.map((f) => (
                        <li key={f} className="flex items-center gap-1">
                          <BarChart3 className="h-2.5 w-2.5 flex-shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* 7. RECOMANDARI TERAPEUTICE                          */}
              {/* ═══════════════════════════════════════════════════ */}
              <ReportSection icon={Pill} number="7" title="Recomandari Terapeutice">
                <div className="space-y-3">
                  {caseData.therapyRecommendations.map((t, i) => (
                    <div
                      key={i}
                      className="rounded-lg px-4 py-3"
                      style={{
                        backgroundColor: i === 0 ? '#F0FDF4' : '#F8FAFC',
                        border: `1px solid ${i === 0 ? '#BBDC9F' : '#E2E8F0'}`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: i === 0 ? '#16A34A' : '#64748B' }}
                          >
                            {t.line}
                          </span>
                          <span className="text-sm font-bold" style={{ color: '#1E293B' }}>
                            {t.drug}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] mb-2">
                        <div>
                          <span style={{ color: '#64748B' }}>Tinta moleculara: </span>
                          <span className="font-semibold" style={{ color: '#1E293B' }}>{t.target}</span>
                        </div>
                        <div>
                          <span style={{ color: '#64748B' }}>Nivel evidenta: </span>
                          <span className="font-semibold" style={{ color: '#1E293B' }}>{t.evidence}</span>
                        </div>
                      </div>
                      <p className="text-[10px]" style={{ color: '#475569' }}>
                        <strong>Ghiduri:</strong> {t.guideline}
                      </p>
                      <p className="text-[10px] mt-1 italic" style={{ color: '#64748B' }}>
                        {t.note}
                      </p>
                    </div>
                  ))}
                </div>
              </ReportSection>

              {/* ═══════════════════════════════════════════════════ */}
              {/* FOOTER                                             */}
              {/* ═══════════════════════════════════════════════════ */}
              <div className="border-t pt-6 space-y-4" style={{ borderColor: '#E2E8F0' }}>
                {/* FHIR compliance */}
                <div
                  className="rounded-lg px-4 py-3"
                  style={{ backgroundColor: '#F0F9FF', border: '1px solid #93C5FD' }}
                >
                  <div className="flex items-start gap-2">
                    <Fingerprint className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: '#1E40AF' }} />
                    <div>
                      <p className="text-[10px] font-semibold" style={{ color: '#1E40AF' }}>
                        Conformitate FHIR R4
                      </p>
                      <p className="text-[10px]" style={{ color: '#3B82F6' }}>
                        Acest raport respecta specificatia HL7 FHIR R4 pentru raportare diagnostica (DiagnosticReport, Observation, Specimen).
                        Toate observatiile histologice sunt mapate la SNOMED CT, iar testele de laborator utilizeaza coduri LOINC standard.
                        Resursele pot fi serializate ca JSON-LD/XML pentru import direct in sisteme EHR/LIS conforme.
                      </p>
                    </div>
                  </div>
                </div>

                {/* IVDR Disclaimer */}
                <div
                  className="rounded-lg px-4 py-3"
                  style={{ backgroundColor: '#FEFCE8', border: '1px solid #FACA15' }}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: '#92400E' }} />
                    <div>
                      <p className="text-[10px] font-semibold" style={{ color: '#92400E' }}>
                        Disclaimer IVDR Art. 2(2)
                      </p>
                      <p className="text-[10px]" style={{ color: '#78350F' }}>
                        Acest raport este generat automat de platforma LUNGEX cu asistenta AI. Rezultatele predictiilor AI
                        au caracter informativ si NU inlocuiesc diagnosticul medical profesional. Toate concluziile
                        trebuie validate de un medic specialist anatomopatolog. Sistemul AI nu este certificat
                        ca dispozitiv medical in vitro conform Regulamentului (UE) 2017/746 (IVDR). Nu trebuie
                        utilizat ca unic criteriu decizional terapeutic.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Digital signature placeholder */}
                <div className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ backgroundColor: '#F3F4F6' }}>
                  <div
                    className="h-12 w-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: '#E5E7EB' }}
                  >
                    <ShieldCheck className="h-6 w-6" style={{ color: '#6B7280' }} />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold" style={{ color: '#374151' }}>
                      Semnatura Digitala Calificata (eIDAS)
                    </p>
                    <p className="text-[10px]" style={{ color: '#9CA3AF' }}>
                      In asteptarea validarii si semnarii de catre medicul specialist anatomopatolog
                    </p>
                    <p className="text-[10px] font-mono mt-0.5" style={{ color: '#D1D5DB' }}>
                      SHA-256: [pending]
                    </p>
                  </div>
                </div>

                {/* Generation details & compliance */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                  <div className="flex items-center gap-4 text-[10px]" style={{ color: '#64748B' }}>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      ISO 15189:2022
                    </span>
                    <span>IVDR 2017/746</span>
                    <span>ISO 13485:2016</span>
                    <span>FHIR R4</span>
                    <span>SNOMED CT</span>
                    <span>LOINC</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px]" style={{ color: '#64748B' }}>
                    <Clock className="h-3 w-3" />
                    <span>
                      Generat: {dateStr} {timeStr}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Bottom Action bar ── */}
          <div
            className="flex flex-wrap items-center justify-end gap-3 rounded-xl px-5 py-4"
            style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors hover:opacity-90"
              style={{ backgroundColor: '#0EA5E9', color: '#FFFFFF' }}
            >
              <Download className="h-4 w-4" />
              Descarca PDF
            </button>
            <button
              onClick={handleValidation}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/10"
              style={{
                border: '1px solid #1E40AF',
                color: '#1E293B',
              }}
            >
              <Send className="h-4 w-4" />
              Trimite pentru Validare
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/10"
              style={{
                border: '1px solid #E2E8F0',
                color: '#64748B',
              }}
            >
              <Printer className="h-4 w-4" />
              Imprima
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════

function ReportSection({
  icon: Icon,
  number,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 pb-2" style={{ borderBottom: '2px solid #1E40AF' }}>
        <Icon className="h-4 w-4" style={{ color: '#1E40AF' }} />
        <h3 className="text-sm font-bold" style={{ color: '#1E40AF' }}>
          {number}. {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

function DataField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#64748B' }}>
        {label}
      </p>
      <p className="text-xs font-semibold" style={{ color: '#1E293B' }}>
        {value}
      </p>
    </div>
  );
}

function InfoCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{
        backgroundColor: accent ? '#1E40AF' : '#F8FAFC',
        border: accent ? 'none' : '1px solid #E2E8F0',
      }}
    >
      <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: accent ? '#93C5FD' : '#64748B' }}>
        {label}
      </p>
      <p className="text-xs font-bold" style={{ color: accent ? '#FFFFFF' : '#1E293B' }}>
        {value}
      </p>
    </div>
  );
}

function MorphologyBar({ label, value }: { label: string; value: number }) {
  const pct = value * 100;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px]" style={{ color: '#64748B' }}>{label}</span>
        <span className="text-[10px] font-mono font-bold" style={{ color: '#1E293B' }}>{pct.toFixed(0)}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E2E8F0' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: pct > 60 ? '#1E40AF' : '#64748B',
          }}
        />
      </div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg px-3 py-2 text-center" style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
      <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#64748B' }}>{label}</p>
      <p className="text-sm font-bold font-mono" style={{ color: '#1E40AF' }}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isPositive = status === 'Mutation' || status === 'Positive';
  const isNegative = status === 'Negative';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
      style={{
        backgroundColor: isPositive ? '#FEE2E2' : isNegative ? '#F0F4F8' : '#DCFCE7',
        color: isPositive ? '#991B1B' : isNegative ? '#64748B' : '#166534',
      }}
    >
      {isPositive ? <AlertTriangle className="h-2.5 w-2.5" /> : isNegative ? <XCircle className="h-2.5 w-2.5" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
      {status}
    </span>
  );
}

function QualityBadge({ quality }: { quality: string }) {
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{
        backgroundColor: quality === 'high' ? '#DCFCE7' : '#FEFCE8',
        color: quality === 'high' ? '#166534' : '#92400E',
      }}
    >
      {quality === 'high' ? 'High' : quality}
    </span>
  );
}

function ConfidenceBadge({ value }: { value: number }) {
  const pct = value * 100;
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
      style={{
        backgroundColor: pct >= 90 ? '#DCFCE7' : pct >= 80 ? '#FEFCE8' : '#FEE2E2',
        color: pct >= 90 ? '#166534' : pct >= 80 ? '#92400E' : '#991B1B',
      }}
    >
      {pct.toFixed(1)}%
    </span>
  );
}

function PathwayCard({
  pathway,
}: {
  pathway: {
    pathway: string;
    status: string;
    score: number;
    keyGenes: string[];
    interpretation: string;
  };
}) {
  const pct = pathway.score * 100;
  const isHigh = pct >= 80;
  const isMedium = pct >= 50 && pct < 80;
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-bold" style={{ color: '#1E293B' }}>
          {pathway.pathway}
        </span>
        <span
          className="text-[10px] font-bold"
          style={{ color: isHigh ? '#DC2626' : isMedium ? '#D97706' : '#16A34A' }}
        >
          {pct.toFixed(0)}%
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden mb-1" style={{ backgroundColor: '#E2E8F0' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: isHigh ? '#DC2626' : isMedium ? '#D97706' : '#16A34A',
          }}
        />
      </div>
      <p className="text-[9px]" style={{ color: '#64748B' }}>
        {pathway.status}
      </p>
    </div>
  );
}

function PredictionCard({
  label,
  prediction,
  confidence,
}: {
  label: string;
  prediction: string;
  confidence: number;
}) {
  const isPositive = prediction.toLowerCase().includes('mutation') || prediction.toLowerCase().includes('positive');
  return (
    <div
      className="rounded-lg px-3 py-2.5 text-center"
      style={{
        backgroundColor: isPositive ? '#FEF2F2' : '#F0FDF4',
        border: `1px solid ${isPositive ? '#FECACA' : '#BBDC9F'}`,
      }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: '#64748B' }}>
        {label}
      </p>
      <p
        className="text-xs font-bold mb-1"
        style={{ color: isPositive ? '#991B1B' : '#166534' }}
      >
        {prediction}
      </p>
      <ConfidenceBadge value={confidence} />
    </div>
  );
}

function MetricBox({
  label,
  value,
  subtext,
}: {
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <div
      className="rounded-lg px-3 py-2.5 text-center"
      style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}
    >
      <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#64748B' }}>
        {label}
      </p>
      <p className="text-sm font-bold font-mono" style={{ color: '#1E40AF' }}>
        {value}
      </p>
      <p className="text-[9px]" style={{ color: '#64748B' }}>
        {subtext}
      </p>
    </div>
  );
}

// Table cell helpers
function Th({ children, align }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <th
      className={`py-2 pr-3 text-[10px] font-semibold uppercase tracking-wider ${align === 'right' ? 'text-right' : 'text-left'}`}
      style={{ color: '#64748B' }}
    >
      {children}
    </th>
  );
}

function Td({ children, bold }: { children: React.ReactNode; bold?: boolean }) {
  return (
    <td className={`py-2.5 pr-3 text-xs ${bold ? 'font-bold' : ''}`} style={{ color: '#1E293B' }}>
      {children}
    </td>
  );
}

function TdNum({ children }: { children: React.ReactNode }) {
  return (
    <td className="py-2.5 pr-3 text-xs text-right font-mono" style={{ color: '#1E293B' }}>
      {children}
    </td>
  );
}
