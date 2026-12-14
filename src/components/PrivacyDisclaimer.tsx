import { Lock, Server, ShieldAlert, ShieldCheck } from 'lucide-react';

export function PrivacyDisclaimer() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
          Privacy Policy &amp; Health Education Disclaimer
        </h1>
        <p className="text-sm text-[#425E61] dark:text-[#A9C2C4]">
          How MediBridge AI protects your information, handles AI requests strictly on the server, and defines safe educational boundaries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
            <ShieldAlert className="w-4 h-4" />
            <span>Medical &amp; Educational Disclaimer</span>
          </div>
          <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
            Not Medical Advice or Diagnosis
          </h2>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            All content across MediBridge AI—including AI Assistant answers, Health Claim Checker verdicts, Nutrition guides, Women&apos;s Wellness topics, and Medical Report Companion explanations—is strictly for general health education.
          </p>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            MediBridge AI does not diagnose diseases, prescribe treatments, replace licensed clinicians, or guarantee medical accuracy. For urgent symptoms such as chest pain, breathing difficulty, or sudden neurological changes, contact local emergency services immediately.
          </p>
        </section>

        <section className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
            <Lock className="w-4 h-4" />
            <span>Private Local Storage</span>
          </div>
          <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
            Your Tracking Data Stays Under Your Control
          </h2>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            Daily wellness habits, Women&apos;s Wellness cycle dates and symptom notes, claim review history, flashcards, and quiz scores are stored locally in your browser (<code className="font-mono text-xs">localStorage</code>) or in your own configured local MySQL database.
          </p>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            MediBridge AI uses zero third-party advertising trackers, zero paid analytics, and does not create public profiles or upload your private notes to external trackers. You can erase all saved history anytime from My Progress.
          </p>
        </section>

        <section className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
            <Server className="w-4 h-4" />
            <span>Medical Report Companion Handling</span>
          </div>
          <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
            Ephemeral PDF Processing
          </h2>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            When you upload a PDF report (max 8 MB, selectable text only), the file is validated and read in temporary server memory. Extracted text is forwarded solely to the configured Gemini AI API to explain medical terms and prepare doctor questions, then discarded immediately.
          </p>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            Report files are never written to disk, never logged in server consoles, and extracted report text is never stored in your activity history.
          </p>
        </section>

        <section className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
            <ShieldCheck className="w-4 h-4" />
            <span>Zero-Cost Free Tier Architecture</span>
          </div>
          <h2 className="font-display text-base font-semibold text-[#0F2426] dark:text-white">
            Free Quota &amp; Key Security
          </h2>
          <p className="text-sm text-[#365356] dark:text-[#B5CECF] leading-relaxed">
            All AI calls run through backend routes using server-side environment variables so API credentials never reach browser code. MediBridge AI operates strictly on free-tier eligible usage and never switches to paid tiers or requests payment details.
          </p>
        </section>
      </div>
    </div>
  );
}
