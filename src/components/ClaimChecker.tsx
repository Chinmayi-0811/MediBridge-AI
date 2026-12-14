import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  HelpCircle,
  History,
  Loader2,
  SearchCheck,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { ApiClientError, callClaimChecker } from '../services/apiClient';
import { ClaimHistoryItem, ClaimVerdict } from '../types/medibridge';

const EXAMPLE_CLAIMS = [
  { label: 'Lemon water & belly fat', text: 'Lemon water melts belly fat.', source: 'Instagram' },
  { label: 'Detox drinks', text: 'Detox drinks remove toxins from the body.', source: 'WhatsApp' },
  {
    label: 'Skipping meals',
    text: 'Skipping meals is the fastest way to lose weight.',
    source: 'YouTube',
  },
  {
    label: 'Internal vaginal washing',
    text: 'Internal vaginal washing is necessary for hygiene.',
    source: 'Social Media',
  },
  {
    label: 'PCOS single-food cure',
    text: 'PCOS can be permanently cured using a single food.',
    source: 'Instagram',
  },
  {
    label: 'Water & all skin problems',
    text: 'Drinking more water cures every skin problem.',
    source: 'Blog',
  },
  {
    label: 'Supplement vs medication',
    text: 'A particular supplement replaces prescribed medication.',
    source: 'Advertisement',
  },
];

const SOURCE_PLATFORMS = [
  'Instagram',
  'WhatsApp',
  'YouTube',
  'News article',
  'Blog',
  'Advertisement',
  'Everyday conversation',
];

function getVerdictStyle(verdict: ClaimVerdict) {
  switch (verdict) {
    case 'Generally supported':
      return {
        box: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
        Icon: CheckCircle2,
      };
    case 'Misleading':
      return {
        box: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
        Icon: AlertTriangle,
      };
    case 'Unsupported':
      return {
        box: 'bg-orange-50 border-orange-200 text-orange-900 dark:bg-orange-950/40 dark:border-orange-800 dark:text-orange-200',
        Icon: AlertCircle,
      };
    case 'Contradicted by established evidence':
      return {
        box: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200',
        Icon: XCircle,
      };
    default:
      return {
        box: 'bg-slate-100 border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200',
        Icon: HelpCircle,
      };
  }
}

export function ClaimChecker() {
  const {
    isOnline,
    aiConfigured,
    quotaExhausted,
    markQuotaExhausted,
    claimHistory,
    addClaimToHistory,
    reportMisleadingClaim,
    deleteClaimHistoryItem,
  } = useMediBridge();

  const [claimText, setClaimText] = useState('');
  const [sourcePlatform, setSourcePlatform] = useState('Instagram');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<ClaimHistoryItem | null>(
    () => claimHistory[0] ?? null
  );
  const [copied, setCopied] = useState(false);
  const [reportingOpen, setReportingOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Exaggerated miracle cure claim');

  const aiDisabled = loading || quotaExhausted || !isOnline || !aiConfigured;

  const analyze = async (textToAnalyze: string, platformToUse?: string) => {
    const trimmed = textToAnalyze.trim();
    if (trimmed.length < 5 || aiDisabled) return;

    setError(null);
    setLoading(true);
    setReportingOpen(false);

    try {
      const result = await callClaimChecker(trimmed, platformToUse);
      const item: ClaimHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        sourcePlatform: platformToUse,
        analysis: result,
      };
      addClaimToHistory(item);
      setActiveItem(item);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'QUOTA_EXHAUSTED') {
        markQuotaExhausted();
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze the claim right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void analyze(claimText, sourcePlatform);
  };

  const handleCopyAnalysis = async () => {
    if (!activeItem) return;
    const a = activeItem.analysis;
    const text = [
      `Claim: ${a.claimSubmitted}`,
      `Verdict: ${a.verdict}`,
      `\nConfidence & Limitations: ${a.confidenceAndLimitations}`,
      `\nWhat it gets right: ${a.whatItGetsRight}`,
      `\nWhat is misleading or incorrect: ${a.whatIsMisleadingOrIncorrect}`,
      `\nSimple explanation: ${a.simpleExplanation}`,
      `\nScientific context: ${a.scientificContext}`,
      `\nEvidence needed: ${a.evidenceNeeded}`,
      a.potentialRedFlags.length
        ? `\nPotential red flags:\n${a.potentialRedFlags.map((r) => `- ${r}`).join('\n')}`
        : '',
      a.saferNextSteps.length
        ? `\nSafer next steps:\n${a.saferNextSteps.map((s) => `- ${s}`).join('\n')}`
        : '',
      a.doctorQuestions.length
        ? `\nQuestions for a healthcare professional:\n${a.doctorQuestions
            .map((q) => `- ${q}`)
            .join('\n')}`
        : '',
      `\nSources note: ${a.sourcesNote}`,
      `\nDisclaimer: Educational information only. Not a diagnosis or substitute for professional medical advice.`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const currentAnalysis = activeItem?.analysis;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
          AI Health Claim Checker
        </h1>
        <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-3xl">
          Paste any health claim from Instagram, WhatsApp, YouTube, news articles, blogs, or advertisements. MediBridge AI evaluates the actual claim in plain language without inventing citations.
        </p>
      </div>

      {/* Input Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="claim-input"
              className="block text-sm font-medium text-[#0F2426] dark:text-white"
            >
              Health Claim to Evaluate
            </label>
            <textarea
              id="claim-input"
              rows={3}
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              disabled={false}
              maxLength={2500}
              placeholder="Paste a claim here (e.g., 'PCOS can be permanently cured using a single food')"
              className="w-full px-4 py-3 rounded-xl border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A] text-sm text-[#0F2426] dark:text-white placeholder-[#708D8F] focus:outline-none focus:ring-2 focus:ring-[#0D9488] disabled:opacity-60"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="claim-source"
              className="block text-sm font-medium text-[#0F2426] dark:text-white"
            >
              Where did you see it?
            </label>
            <select
              id="claim-source"
              value={sourcePlatform}
              onChange={(e) => setSourcePlatform(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A] text-sm text-[#0F2426] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            >
              {SOURCE_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={aiDisabled || claimText.trim().length < 5}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <SearchCheck className="w-4 h-4" />
                  <span>Analyze Claim</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Example Claims */}
        <div className="pt-3 border-t border-[#E5F0EE] dark:border-[#1E3235] space-y-2">
          <div className="text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]">
            Try an example claim
          </div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_CLAIMS.map((ex) => (
              <button
                key={ex.text}
                type="button"
                disabled={aiDisabled}
                onClick={() => {
                  setClaimText(ex.text);
                  setSourcePlatform(ex.source);
                  void analyze(ex.text, ex.source);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F6FAF9] hover:bg-[#E6F6F3] dark:bg-[#0E1A1C] dark:hover:bg-[#153133] border border-[#DCEAE7] dark:border-[#1E3235] text-[#1F3A3D] dark:text-[#C8DFDF] disabled:opacity-50 transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {/* Main Results + History Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {loading ? (
            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-8 flex items-center gap-3 text-sm text-[#425E61] dark:text-[#A9C2C4]">
              <Loader2 className="w-5 h-5 animate-spin text-[#0D9488]" />
              <span>Evaluating scientific context, limitations, and safer next steps...</span>
            </div>
          ) : currentAnalysis && activeItem ? (
            <article className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-6">
              {/* Verdict Header */}
              <div className="space-y-4 pb-5 border-b border-[#E5F0EE] dark:border-[#1E3235]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {(() => {
                    const style = getVerdictStyle(currentAnalysis.verdict);
                    const VerdictIcon = style.Icon;
                    return (
                      <div
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-sm font-semibold ${style.box}`}
                      >
                        <VerdictIcon className="w-4 h-4 shrink-0" />
                        <span>Verdict: {currentAnalysis.verdict}</span>
                      </div>
                    );
                  })()}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyAnalysis()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0D9488]" />
                          <span>Copied Analysis</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Analysis</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportingOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] text-[#4D6B6E] hover:bg-[#F1F8F6] dark:text-[#A9C2C4] dark:hover:bg-[#162628]"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>
                        {activeItem.reportedMisleading ? 'Flagged Locally' : 'Report Misleading'}
                      </span>
                    </button>
                  </div>
                </div>

                {reportingOpen && (
                  <div className="p-4 rounded-xl bg-[#F6FAF9] dark:bg-[#0E1A1C] border border-[#DCEAE7] dark:border-[#1E3235] space-y-3">
                    <p className="text-xs font-medium text-[#0F2426] dark:text-white">
                      Flag this claim in your local review log
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg text-xs border border-[#CBE0DC] dark:border-[#2B4649] bg-white dark:bg-[#122022]"
                      >
                        <option value="Exaggerated miracle cure claim">
                          Exaggerated miracle cure claim
                        </option>
                        <option value="Advises stopping prescribed care">
                          Advises stopping prescribed care
                        </option>
                        <option value="Unsafe hygiene or health practice">
                          Unsafe hygiene or health practice
                        </option>
                        <option value="Unsubstantiated supplement promotion">
                          Unsubstantiated supplement promotion
                        </option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          reportMisleadingClaim(activeItem.id, reportReason);
                          setActiveItem((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  reportedMisleading: {
                                    reason: reportReason,
                                    reportedAt: new Date().toISOString(),
                                  },
                                }
                              : null
                          );
                          setReportingOpen(false);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73]"
                      >
                        Save Flag
                      </button>
                    </div>
                  </div>
                )}

                {activeItem.reportedMisleading && (
                  <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                    Flagged in local history: {activeItem.reportedMisleading.reason}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                    Claim Submitted{activeItem.sourcePlatform ? ` · Source: ${activeItem.sourcePlatform}` : ''}
                  </div>
                  <p className="text-base font-medium text-[#0F2426] dark:text-white">
                    “{currentAnalysis.claimSubmitted}”
                  </p>
                </div>
              </div>

              {/* 12 Structured Assessment Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                    What the Claim Gets Right
                  </h3>
                  <p className="text-sm text-[#284245] dark:text-[#C8DFDF] leading-relaxed">
                    {currentAnalysis.whatItGetsRight}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1.5">
                  <h3 className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    What Is Misleading or Incorrect
                  </h3>
                  <p className="text-sm text-[#284245] dark:text-[#C8DFDF] leading-relaxed">
                    {currentAnalysis.whatIsMisleadingOrIncorrect}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-[#284245] dark:text-[#C8DFDF] leading-relaxed">
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                    Explanation in Simple Language
                  </h3>
                  <p>{currentAnalysis.simpleExplanation}</p>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                    Relevant Scientific Context
                  </h3>
                  <p>{currentAnalysis.scientificContext}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                      Confidence &amp; Limitations
                    </h3>
                    <p>{currentAnalysis.confidenceAndLimitations}</p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                      Evidence Needed to Assess
                    </h3>
                    <p>{currentAnalysis.evidenceNeeded}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#E5F0EE] dark:border-[#1E3235]">
                <div className="space-y-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2426] dark:text-white">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                    <span>Potential Red Flags</span>
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-4">
                    {currentAnalysis.potentialRedFlags.map((rf, i) => (
                      <li key={i}>{rf}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                    Safer Next Steps
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-4">
                    {currentAnalysis.saferNextSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                    Questions for a Healthcare Professional
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-4">
                    {currentAnalysis.doctorQuestions.map((dq, i) => (
                      <li key={i}>{dq}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5F0EE] dark:border-[#1E3235] space-y-2 text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                <p>
                  <strong className="text-[#0F2426] dark:text-white">Sources Note:</strong>{' '}
                  {currentAnalysis.sourcesNote}
                </p>
                <p>
                  Educational information only. Not a diagnosis or a substitute for professional medical advice.
                </p>
              </div>
            </article>
          ) : (
            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-8 text-center space-y-2">
              <SearchCheck className="w-8 h-8 mx-auto text-[#0D9488] dark:text-[#5EEAD4]" />
              <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                Ready to evaluate a health claim
              </h2>
              <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-md mx-auto">
                Enter a claim above or select one of the common social media examples to see a structured 12-point educational analysis.
              </p>
            </div>
          )}
        </div>

        {/* Claim History */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#0F2426] dark:text-white">
              <History className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
              <span>Claim History</span>
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#4D6B6E] dark:text-[#90AEB0]">
              {claimHistory.length}
            </span>
          </div>

          {claimHistory.length === 0 ? (
            <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0] py-4">
              Analyzed claims will appear here so you can revisit or copy them anytime.
            </p>
          ) : (
            <ul className="space-y-2.5 max-h-[540px] overflow-y-auto">
              {claimHistory.map((item) => {
                const selected = activeItem?.id === item.id;
                return (
                  <li
                    key={item.id}
                    className={`rounded-xl border p-3 transition-colors ${
                      selected
                        ? 'bg-[#EAF7F4] border-[#8DD3C7] dark:bg-[#153133] dark:border-[#28595C]'
                        : 'bg-[#F8FCFB] border-[#E5F0EE] hover:bg-[#EFF8F6] dark:bg-[#0E1A1C] dark:border-[#1E3235] dark:hover:bg-[#162628]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveItem(item);
                          setReportingOpen(false);
                        }}
                        className="text-left flex-1 min-w-0 space-y-1"
                      >
                        <div className="text-xs font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                          {item.analysis.verdict}
                        </div>
                        <p className="text-xs text-[#173032] dark:text-[#DCEBEC] line-clamp-2">
                          {item.analysis.claimSubmitted}
                        </p>
                        <div className="text-[11px] text-[#5E7B7E] dark:text-[#86A4A6]">
                          {item.sourcePlatform || 'General'} ·{' '}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete claim from history"
                        onClick={() => {
                          deleteClaimHistoryItem(item.id);
                          if (activeItem?.id === item.id) {
                            setActiveItem(null);
                          }
                        }}
                        className="p-1 text-[#638083] hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
