import { useRef, useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { ApiClientError, callReportCompanion } from '../services/apiClient';
import { MedicalReportAnalysisResult } from '../types/medibridge';

const MAX_BYTES = 8 * 1024 * 1024;

export function ReportCompanion() {
  const {
    isOnline,
    aiConfigured,
    quotaExhausted,
    markQuotaExhausted,
    recordReportReview,
  } = useMediBridge();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{
    result: MedicalReportAnalysisResult;
    pageCount: number;
  } | null>(null);

  const aiDisabled = loading || quotaExhausted || !isOnline || !aiConfigured;

  const validateAndSetFile = (file: File | null) => {
    setError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setSelectedFile(null);
      setError('Unsupported file type. Please select a PDF file (.pdf).');
      return;
    }
    if (file.size > MAX_BYTES) {
      setSelectedFile(null);
      setError('File exceeds the 8 MB maximum limit. Please choose a smaller PDF.');
      return;
    }
    setSelectedFile(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || aiDisabled) return;
    setError(null);
    setLoading(true);
    try {
      const response = await callReportCompanion(selectedFile);
      setAnalysis({
        result: response.result,
        pageCount: response.pageCount,
      });
      recordReportReview();
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'QUOTA_EXHAUSTED') {
        markQuotaExhausted();
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Could not extract or explain this PDF report.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearView = () => {
    setSelectedFile(null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
            Medical Report Companion
          </h1>
          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-3xl">
            Upload a digital lab or clinical PDF (selectable text, up to 8 MB) to translate medical terminology into plain language and prepare questions for your clinician.
          </p>
        </div>
        {(selectedFile || analysis) && (
          <button
            type="button"
            onClick={clearView}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] bg-white dark:bg-[#122022] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Screen</span>
          </button>
        )}
      </div>

      {/* Explicit Privacy & Ephemeral Processing Notice */}
      <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
        <div className="flex items-start gap-2.5 text-[#173032] dark:text-[#DCEBEC]">
          <Lock className="w-4 h-4 mt-0.5 shrink-0 text-[#0D9488] dark:text-[#5EEAD4]" />
          <div>
            <p className="font-semibold">Ephemeral Privacy Handling</p>
            <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0] mt-0.5 leading-relaxed">
              Your PDF is validated in server memory, never saved to disk, never stored in activity history, and never sent to analytics. Extracted text is sent only to the configured Gemini AI service to generate your educational guide.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 text-[#173032] dark:text-[#DCEBEC]">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#0D9488] dark:text-[#5EEAD4]" />
          <div>
            <p className="font-semibold">Educational Boundaries</p>
            <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0] mt-0.5 leading-relaxed">
              This companion never diagnoses, prescribes, tells you to stop medications, or declares an overall report normal or abnormal. Always confirm interpretation with your ordering clinician.
            </p>
          </div>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
        <div className="border-2 border-dashed border-[#CBE0DC] dark:border-[#2B4649] rounded-2xl p-6 sm:p-8 text-center space-y-3 bg-[#F8FCFB] dark:bg-[#0E1A1C]">
          <Upload className="w-7 h-7 mx-auto text-[#0D9488] dark:text-[#5EEAD4]" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0F2426] dark:text-white">
              Select a selectable-text PDF report (Max 8 MB)
            </p>
            <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
              Only <code className="font-mono">.pdf</code> files are accepted. Scanned image-only PDFs are rejected.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            disabled={quotaExhausted || !isOnline || !aiConfigured}
            onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
            className="hidden"
            id="report-pdf-input"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <label
              htmlFor="report-pdf-input"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[#CBE0DC] dark:border-[#2B4649] bg-white dark:bg-[#122022] hover:bg-[#EFF8F6] cursor-pointer ${
                quotaExhausted || !isOnline || !aiConfigured ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <FileText className="w-4 h-4 text-[#0D9488]" />
              <span>Choose PDF File</span>
            </label>

            {selectedFile && (
              <button
                type="button"
                disabled={aiDisabled}
                onClick={() => void handleAnalyze()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extracting &amp; Explaining...</span>
                  </>
                ) : (
                  <span>Explain Terminology</span>
                )}
              </button>
            )}
          </div>

          {selectedFile && (
            <p className="text-xs font-mono tabular-nums text-[#0B6E66] dark:text-[#5EEAD4]">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results */}
      {analysis && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
              <span className="font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
                Educational Terminology Guide
              </span>
              <span className="font-mono tabular-nums">
                Processed {analysis.pageCount} {analysis.pageCount === 1 ? 'page' : 'pages'} ephemerally
              </span>
            </div>
            <p className="text-sm text-[#173032] dark:text-[#DCEBEC] leading-relaxed">
              {analysis.result.summary}
            </p>
            <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1.5">
              <h2 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                What Reference Ranges Generally Mean
              </h2>
              <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
                {analysis.result.referenceRangeEducation}
              </p>
            </div>
          </div>

          {analysis.result.medicalTerms.length > 0 && (
            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                Medical Terms &amp; Abbreviations Explained
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.result.medicalTerms.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-1"
                  >
                    <div className="text-sm font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                      {item.term}
                    </div>
                    <p className="text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
                      {item.plainExplanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.result.highlightedValuesFromReport.length > 0 && (
            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4 overflow-x-auto">
              <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
                Values Explicitly Marked High or Low in the Report
              </h2>
              <table className="w-full text-left border-collapse min-w-[540px] text-sm">
                <thead>
                  <tr className="border-b border-[#E5F0EE] dark:border-[#1E3235] text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                    <th className="py-2 pr-4 font-medium">Item</th>
                    <th className="py-2 pr-4 font-medium">Reported Value</th>
                    <th className="py-2 pr-4 font-medium">Report Flag</th>
                    <th className="py-2 font-medium">General Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF5F3] dark:divide-[#192A2D]">
                  {analysis.result.highlightedValuesFromReport.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-medium text-[#0F2426] dark:text-white">
                        {row.label}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-xs">
                        {row.reportedValue}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-amber-800 dark:text-amber-300">
                        {row.reportFlag}
                      </td>
                      <td className="py-3 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF]">
                        {row.educationalNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#0F2426] dark:text-white">
                <Stethoscope className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
                <span>Questions to Ask Your Clinician</span>
              </h2>
              <ul className="space-y-1.5 text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                {analysis.result.doctorQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-5 space-y-3">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#0F2426] dark:text-white">
                <Info className="w-4 h-4 text-[#0D9488] dark:text-[#5EEAD4]" />
                <span>Why Context Matters</span>
              </h2>
              <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
                {analysis.result.contextNote}
              </p>
              <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                AI summaries may miss nuance or formatting details. Never change medications or treatment plans based on an automated explanation.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
