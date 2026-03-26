import { useState, useMemo } from 'react';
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
  HelpCircle,
  Clock,
  User,
  Microscope,
  Dna,
  Brain,
  Pill,
  Activity,
} from 'lucide-react';
import { mockPatients, mockGeneExpression } from '../../data/mockData';
import type { MutationPrediction, GeneExpression } from '../../data/mockData';

// ── Therapy map ────────────────────────────────────────────────
const THERAPY_MAP: Record<string, { therapies: string[]; line: string }> = {
  EGFR: { therapies: ['Osimertinib', 'Erlotinib', 'Gefitinib'], line: 'Prima linie' },
  KRAS: { therapies: ['Sotorasib', 'Adagrasib'], line: 'Prima linie (KRAS G12C)' },
  ALK: { therapies: ['Alectinib', 'Crizotinib', 'Lorlatinib'], line: 'Prima linie' },
  ROS1: { therapies: ['Crizotinib', 'Entrectinib'], line: 'Prima linie' },
  RET: { therapies: ['Selpercatinib', 'Pralsetinib'], line: 'Prima linie' },
  NTRK: { therapies: ['Larotrectinib', 'Entrectinib'], line: 'Agnostic tumoral' },
  MET: { therapies: ['Capmatinib', 'Tepotinib'], line: 'Prima linie (MET exon 14)' },
};

// ── Component ──────────────────────────────────────────────────
export default function ClinicalReport() {
  const [selectedPatientId, setSelectedPatientId] = useState(mockPatients[0].id);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);

  const patient = useMemo(
    () => mockPatients.find((p) => p.id === selectedPatientId) ?? mockPatients[0],
    [selectedPatientId],
  );

  const detectedMutations = useMemo(
    () => patient.mutations.filter((m) => m.status === 'Detected'),
    [patient],
  );

  const topGenes = useMemo(
    () =>
      [...mockGeneExpression]
        .filter((g) => g.significant)
        .sort((a, b) => Math.abs(b.logFC) - Math.abs(a.logFC))
        .slice(0, 8),
    [],
  );

  const handleGenerate = () => {
    setGenerating(true);
    setReportGenerated(false);
    setTimeout(() => {
      setGenerating(false);
      setReportGenerated(true);
    }, 1500);
  };

  const handleExportPDF = () => {
    alert('PDF generat cu succes!\n\nFisier: Raport_' + patient.id + '.pdf');
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('ro-RO', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const timeStr = now.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col gap-4">
      {/* ── Header bar ── */}
      <div
        className="flex flex-wrap items-center gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: 'var(--lungex-surface)' }}
      >
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5" style={{ color: 'var(--lungex-accent)' }} />
          <span className="text-base font-bold tracking-wide" style={{ color: 'var(--lungex-text)' }}>
            LUNGEX
          </span>
        </div>
        <div className="h-5 w-px mx-1" style={{ backgroundColor: 'var(--lungex-surface-light)' }} />
        <span className="text-sm font-semibold" style={{ color: 'var(--lungex-text)' }}>
          Raport Clinic Integrat
        </span>

        <div className="flex-1" />

        {/* Patient selector */}
        <div className="relative">
          <select
            value={selectedPatientId}
            onChange={(e) => {
              setSelectedPatientId(e.target.value);
              setReportGenerated(false);
            }}
            className="appearance-none rounded-lg pl-3 pr-8 py-2 text-xs font-medium outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--lungex-surface-light)',
              color: 'var(--lungex-text)',
              border: '1px solid var(--lungex-surface-light)',
            }}
          >
            {mockPatients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} &middot; {p.histology}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
            style={{ color: 'var(--lungex-text-muted)' }}
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: 'var(--lungex-accent)', color: '#1A2332' }}
        >
          {generating ? (
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {generating ? 'Se genereaza...' : 'Genereaza Raport'}
        </button>

        <button
          onClick={handleExportPDF}
          disabled={!reportGenerated}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors hover:bg-white/10 disabled:opacity-30"
          style={{
            border: '1px solid var(--lungex-surface-light)',
            color: 'var(--lungex-text)',
          }}
        >
          <Download className="h-3.5 w-3.5" />
          Export PDF
        </button>
      </div>

      {/* ── Report content ── */}
      {!reportGenerated && !generating && (
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-xl py-20"
          style={{ backgroundColor: 'var(--lungex-surface)' }}
        >
          <FileText className="h-12 w-12" style={{ color: 'var(--lungex-text-muted)', opacity: 0.3 }} />
          <p className="text-sm" style={{ color: 'var(--lungex-text-muted)' }}>
            Selectati un pacient si apasati &quot;Genereaza Raport&quot;
          </p>
        </div>
      )}

      {generating && (
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-xl py-20"
          style={{ backgroundColor: 'var(--lungex-surface)' }}
        >
          <Sparkles className="h-10 w-10 animate-spin" style={{ color: 'var(--lungex-accent)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--lungex-text)' }}>
            Se compileaza raportul clinic...
          </p>
        </div>
      )}

      {reportGenerated && (
        <>
          {/* The report "document" - light background */}
          <div
            className="rounded-xl overflow-hidden shadow-lg"
            style={{ backgroundColor: '#F8F9FA', color: '#1A1A2E' }}
          >
            {/* Report internal header */}
            <div
              className="px-8 py-6 flex items-center justify-between"
              style={{ backgroundColor: '#1F4E79', color: '#fff' }}
            >
              <div>
                <h2 className="text-lg font-bold tracking-wide">LUNGEX - Raport Clinic Integrat</h2>
                <p className="text-xs mt-1 opacity-80">
                  Platforma de Oncologie de Precizie | Proiect MySMIS 354132
                </p>
              </div>
              <div className="text-right text-xs opacity-80">
                <p>Generat: {dateStr} {timeStr}</p>
                <p>Ref: RPT-{patient.id.replace('LUNGEX-', '')}</p>
              </div>
            </div>

            <div className="px-8 py-6 space-y-6">
              {/* Section 1 - Patient Data */}
              <ReportSection icon={User} title="1. Date Pacient" color="#1F4E79">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <DataField label="ID Pacient" value={patient.id} />
                  <DataField label="Varsta" value={`${patient.age} ani`} />
                  <DataField label="Sex" value={patient.sex === 'M' ? 'Masculin' : 'Feminin'} />
                  <DataField label="Data analizei" value={patient.date} />
                </div>
              </ReportSection>

              {/* Section 2 - Histopathological Analysis */}
              <ReportSection icon={Microscope} title="2. Analiza Histopatologica" color="#1F4E79">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <DataField label="Tip tumoral" value={patient.histology} />
                    <DataField label="Grad" value="G2 - Moderat diferentiat" />
                    <DataField label="Stadiu" value={`Stadiu ${patient.stage}`} />
                    <DataField label="Protocol" value="H&E + IHC panel" />
                  </div>
                  {/* WSI thumbnail placeholder */}
                  <div
                    className="w-36 h-28 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #F0C8D0 0%, #E8B8C4 50%, #D890A0 100%)',
                    }}
                  >
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-white/60" style={{ color: '#6B2D5B' }}>
                      WSI Preview
                    </span>
                  </div>
                </div>
              </ReportSection>

              {/* Section 3 - Transcriptomic Profile */}
              <ReportSection icon={Dna} title="3. Profil Transcriptomic" color="#1F4E79">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: '2px solid #E0E0E0' }}>
                        <th className="text-left py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Gena
                        </th>
                        <th className="text-left py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Categorie
                        </th>
                        <th className="text-right py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          logFC
                        </th>
                        <th className="text-right py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Expresie
                        </th>
                        <th className="text-left py-2 font-semibold" style={{ color: '#555', minWidth: 120 }}>
                          Nivel
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {topGenes.map((g) => (
                        <GeneRow key={g.gene} gene={g} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </ReportSection>

              {/* Section 4 - AI Mutation Predictions */}
              <ReportSection icon={Brain} title="4. Predictii AI Mutatii" color="#1F4E79">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: '2px solid #E0E0E0' }}>
                        <th className="text-left py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Mutatie
                        </th>
                        <th className="text-right py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Probabilitate
                        </th>
                        <th className="text-right py-2 pr-3 font-semibold" style={{ color: '#555' }}>
                          Incredere
                        </th>
                        <th className="text-left py-2 pr-3 font-semibold" style={{ color: '#555', minWidth: 80 }}>
                          Conf.
                        </th>
                        <th className="text-left py-2 font-semibold" style={{ color: '#555' }}>
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {patient.mutations.map((m) => (
                        <MutationRow key={m.gene} mutation={m} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </ReportSection>

              {/* Section 5 - AI Explainability */}
              <ReportSection icon={ShieldCheck} title="5. Explicabilitate AI" color="#1F4E79">
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed" style={{ color: '#444' }}>
                    Analiza GradCAM a identificat regiunile cu cea mai mare relevanta diagnostica in
                    imaginea histopatologica. Modelul de clasificare a obtinut un scor de incredere
                    de <strong>0.92</strong> pentru predictia principala.
                  </p>
                  <div
                    className="rounded-lg px-4 py-3"
                    style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}
                  >
                    <p className="text-xs font-semibold mb-1" style={{ color: '#1E40AF' }}>
                      Regiuni relevante identificate:
                    </p>
                    <ul className="text-xs space-y-1" style={{ color: '#1E3A5F' }}>
                      <li>&#8226; Pattern glandular atipic cu invazie stromala</li>
                      <li>&#8226; Arhitectura cribriformma cu pleomorfism nuclear</li>
                      <li>&#8226; Rata mitoza crescuta in zona tumorala centrala</li>
                      <li>&#8226; Infiltrat limfocitar peritumoral moderat</li>
                    </ul>
                  </div>
                  <p className="text-[10px] italic" style={{ color: '#888' }}>
                    Metoda: Gradient-weighted Class Activation Mapping (Grad-CAM) pe ultimul bloc
                    convolutional al modelului ResNet50 antrenat pe cohorta LUNGEX.
                  </p>
                </div>
              </ReportSection>

              {/* Section 6 - Therapeutic Recommendations */}
              <ReportSection icon={Pill} title="6. Recomandari Terapeutice" color="#1F4E79">
                {detectedMutations.length === 0 ? (
                  <p className="text-xs" style={{ color: '#888' }}>
                    Nu au fost detectate mutatii actionabile. Se recomanda evaluare suplimentara.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {detectedMutations.map((m) => {
                      const therapy = THERAPY_MAP[m.gene];
                      if (!therapy) return null;
                      return (
                        <div
                          key={m.gene}
                          className="rounded-lg px-4 py-3"
                          style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                              style={{ backgroundColor: m.color }}
                            >
                              {m.gene}
                            </span>
                            <span className="text-xs font-semibold" style={{ color: '#166534' }}>
                              Mutatie detectata (prob. {(m.probability * 100).toFixed(0)}%)
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {therapy.therapies.map((t) => (
                              <span
                                key={t}
                                className="rounded-md px-2.5 py-1 text-[11px] font-medium"
                                style={{ backgroundColor: '#DCFCE7', color: '#14532D' }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                          <p className="text-[10px] mt-2" style={{ color: '#166534' }}>
                            Linie terapeutica: {therapy.line} | Conform ghidurilor ESMO/NCCN 2026
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ReportSection>

              {/* Divider */}
              <div className="border-t" style={{ borderColor: '#E0E0E0' }} />

              {/* Footer / Disclaimer */}
              <div className="space-y-3">
                <div
                  className="rounded-lg px-4 py-3"
                  style={{ backgroundColor: '#FEF3C7', border: '1px solid #FDE68A' }}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: '#92400E' }} />
                    <p className="text-[11px] leading-relaxed" style={{ color: '#78350F' }}>
                      <strong>Disclaimer:</strong> Acest raport este generat automat de sistemul LUNGEX AI.
                      Rezultatele trebuie validate de un medic specialist. Nu inlocuieste consultul medical
                      profesional si nu trebuie utilizat ca unic criteriu decizional terapeutic.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[10px]" style={{ color: '#888' }}>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      IVDR 2017/746
                    </span>
                    <span>ISO 13485:2016</span>
                    <span>CE-IVD (in curs)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      Generat: {dateStr} {timeStr}
                    </span>
                  </div>
                </div>

                {/* Digital signature placeholder */}
                <div className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ backgroundColor: '#F3F4F6' }}>
                  <div
                    className="h-10 w-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: '#E5E7EB' }}
                  >
                    <ShieldCheck className="h-5 w-5" style={{ color: '#6B7280' }} />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold" style={{ color: '#374151' }}>
                      Semnatura Digitala
                    </p>
                    <p className="text-[10px]" style={{ color: '#9CA3AF' }}>
                      In asteptarea validarii de catre medicul specialist
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Action bar ── */}
          <div
            className="flex flex-wrap items-center justify-end gap-3 rounded-xl px-5 py-4"
            style={{ backgroundColor: 'var(--lungex-surface)' }}
          >
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--lungex-accent)', color: '#1A2332' }}
            >
              <Download className="h-4 w-4" />
              Descarca PDF
            </button>
            <button
              onClick={() => alert('Raportul a fost trimis pentru validare!')}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/10"
              style={{
                border: '1px solid var(--lungex-primary-light)',
                color: 'var(--lungex-text)',
              }}
            >
              <Send className="h-4 w-4" />
              Trimite pentru Validare
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/10"
              style={{
                border: '1px solid var(--lungex-surface-light)',
                color: 'var(--lungex-text-muted)',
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

// ── Sub-components ─────────────────────────────────────────────

function ReportSection({
  icon: Icon,
  title,
  color,
  children,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 pb-2" style={{ borderBottom: `2px solid ${color}` }}>
        <Icon className="h-4 w-4" style={{ color }} />
        <h3 className="text-sm font-bold" style={{ color }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

function DataField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#888' }}>
        {label}
      </p>
      <p className="text-xs font-semibold" style={{ color: '#1A1A2E' }}>
        {value}
      </p>
    </div>
  );
}

function GeneRow({ gene }: { gene: GeneExpression }) {
  const maxExpr = 1300;
  const pct = Math.min((gene.expression / maxExpr) * 100, 100);
  const barColor = gene.logFC > 0 ? '#E74C3C' : '#3498DB';
  const catLabels: Record<string, string> = {
    oncogene: 'Oncogena',
    suppressor: 'Supresor',
    target: 'Tinta',
    other: 'Altele',
  };
  return (
    <tr style={{ borderBottom: '1px solid #F0F0F0' }}>
      <td className="py-2 pr-3 font-semibold" style={{ color: '#1A1A2E' }}>
        {gene.gene}
      </td>
      <td className="py-2 pr-3">
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{
            backgroundColor:
              gene.category === 'oncogene'
                ? '#FEE2E2'
                : gene.category === 'suppressor'
                  ? '#DBEAFE'
                  : gene.category === 'target'
                    ? '#D1FAE5'
                    : '#F3F4F6',
            color:
              gene.category === 'oncogene'
                ? '#991B1B'
                : gene.category === 'suppressor'
                  ? '#1E3A8A'
                  : gene.category === 'target'
                    ? '#065F46'
                    : '#374151',
          }}
        >
          {catLabels[gene.category]}
        </span>
      </td>
      <td className="py-2 pr-3 text-right font-mono" style={{ color: gene.logFC > 0 ? '#DC2626' : '#2563EB' }}>
        {gene.logFC > 0 ? '+' : ''}
        {gene.logFC.toFixed(1)}
      </td>
      <td className="py-2 pr-3 text-right font-mono" style={{ color: '#1A1A2E' }}>
        {gene.expression}
      </td>
      <td className="py-2">
        <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: '#F0F0F0' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, backgroundColor: barColor }}
          />
        </div>
      </td>
    </tr>
  );
}

function MutationRow({ mutation }: { mutation: MutationPrediction }) {
  const confPct = mutation.confidence * 100;
  const statusConfig: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    Detected: {
      bg: '#DCFCE7',
      text: '#166534',
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    'Not Detected': {
      bg: '#F3F4F6',
      text: '#6B7280',
      icon: <HelpCircle className="h-3 w-3" />,
    },
    Uncertain: {
      bg: '#FEF3C7',
      text: '#92400E',
      icon: <AlertTriangle className="h-3 w-3" />,
    },
  };
  const sc = statusConfig[mutation.status] ?? statusConfig['Not Detected'];

  return (
    <tr style={{ borderBottom: '1px solid #F0F0F0' }}>
      <td className="py-2 pr-3">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: mutation.color }} />
          <span className="font-semibold" style={{ color: '#1A1A2E' }}>
            {mutation.gene}
          </span>
        </span>
      </td>
      <td className="py-2 pr-3 text-right font-mono" style={{ color: '#1A1A2E' }}>
        {(mutation.probability * 100).toFixed(0)}%
      </td>
      <td className="py-2 pr-3 text-right font-mono" style={{ color: '#1A1A2E' }}>
        {(mutation.confidence * 100).toFixed(0)}%
      </td>
      <td className="py-2 pr-3">
        <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: '#F0F0F0', width: 80 }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${confPct}%`,
              backgroundColor:
                confPct >= 85 ? '#22C55E' : confPct >= 70 ? '#F59E0B' : '#EF4444',
            }}
          />
        </div>
      </td>
      <td className="py-2">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{ backgroundColor: sc.bg, color: sc.text }}
        >
          {sc.icon}
          {mutation.status}
        </span>
      </td>
    </tr>
  );
}
