import { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Check,
  Copy,
  Loader2,
  MessageSquare,
  Send,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { ApiClientError, callHealthAssistant } from '../services/apiClient';
import { AssistantMessage } from '../types/medibridge';

const STARTER_QUESTIONS = [
  'What is PCOS?',
  'Why do people feel tired even after sleeping?',
  'What does dehydration mean?',
  'How can I build a healthier sleep routine?',
  'Explain insulin resistance in simple language',
  'What is the difference between a viral infection and a bacterial infection?',
  'What should I ask my doctor about recurring headaches?',
];

export function HealthAssistant() {
  const {
    assistantPrefill,
    clearAssistantPrefill,
    isOnline,
    aiConfigured,
    quotaExhausted,
    markQuotaExhausted,
    recordAssistantQuestion,
  } = useMediBridge();

  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const aiDisabled = loading || quotaExhausted || !isOnline || !aiConfigured;

  useEffect(() => {
    if (assistantPrefill) {
      setInput(assistantPrefill);
      clearAssistantPrefill();
    }
  }, [assistantPrefill, clearAssistantPrefill]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || aiDisabled) return;

    setError(null);
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const result = await callHealthAssistant(historyPayload, trimmed);
      const assistantMsg: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.answer,
        keyPoints: result.keyPoints,
        followUpQuestions: result.followUpQuestions,
        doctorQuestions: result.doctorQuestions,
        emergencyNotice: result.emergencyNotice,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      recordAssistantQuestion(trimmed);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'QUOTA_EXHAUSTED') {
        markQuotaExhausted();
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the AI Health Assistant. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleCopy = async (msg: AssistantMessage) => {
    const sections = [
      msg.content,
      msg.keyPoints?.length
        ? `\nKey takeaways:\n${msg.keyPoints.map((k) => `- ${k}`).join('\n')}`
        : '',
      msg.doctorQuestions?.length
        ? `\nQuestions for a healthcare professional:\n${msg.doctorQuestions
            .map((q) => `- ${q}`)
            .join('\n')}`
        : '',
      '\nEducational information only. Not a diagnosis or medical advice.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(sections);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
            AI Health Assistant
          </h1>
          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-2xl">
            Ask everyday health, wellness, or medical terminology questions in natural language. Responses stay strictly educational and help you prepare thoughtful doctor questions.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#DCEAE7] dark:border-[#1E3235] bg-white dark:bg-[#122022] text-[#365356] dark:text-[#A9C2C4] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {/* Chat Container */}
      <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl flex flex-col min-h-[540px]">
        <div className="flex-1 p-4 sm:p-6 space-y-5 overflow-y-auto max-h-[620px]">
          {messages.length === 0 ? (
            <div className="py-6 space-y-6">
              <div className="max-w-lg space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#EAF7F4] dark:bg-[#153133] text-[#0D9488] dark:text-[#5EEAD4] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#0F2426] dark:text-white">
                  Start an educational health conversation
                </h2>
                <p className="text-sm text-[#425E61] dark:text-[#A9C2C4]">
                  Select a starter prompt below or ask your own question. If you are experiencing chest pain, trouble breathing, or another medical emergency, contact local emergency services immediately.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]">
                  Suggested questions
                </div>
                <div className="flex flex-wrap gap-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={aiDisabled}
                      onClick={() => void sendQuestion(q)}
                      className="text-left px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F6FAF9] hover:bg-[#E6F6F3] dark:bg-[#0E1A1C] dark:hover:bg-[#153133] border border-[#DCEAE7] dark:border-[#1E3235] text-[#1F3A3D] dark:text-[#C8DFDF] disabled:opacity-50 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 bg-[#0D9488] text-white text-sm leading-relaxed">
                    {msg.content}
                  </div>
                ) : (
                  <div className="max-w-full sm:max-w-[90%] rounded-2xl border border-[#DCEAE7] dark:border-[#1E3235] bg-[#F8FCFB] dark:bg-[#0E1A1C] p-5 space-y-4">
                    {msg.emergencyNotice && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
                      >
                        <AlertOctagon className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{msg.emergencyNotice}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
                        MediBridge AI · Educational Response
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#4D6B6E] hover:bg-[#E6F6F3] dark:text-[#90AEB0] dark:hover:bg-[#153133]"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#0D9488]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-sm text-[#173032] dark:text-[#DCEBEC] leading-relaxed whitespace-pre-line">
                      {msg.content}
                    </div>

                    {msg.keyPoints && msg.keyPoints.length > 0 && (
                      <div className="pt-3 border-t border-[#E5F0EE] dark:border-[#1E3235] space-y-2">
                        <h3 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                          Key Takeaways
                        </h3>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                          {msg.keyPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.doctorQuestions && msg.doctorQuestions.length > 0 && (
                      <div className="pt-3 border-t border-[#E5F0EE] dark:border-[#1E3235] space-y-2">
                        <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2426] dark:text-white">
                          <Stethoscope className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#5EEAD4]" />
                          <span>Questions You Could Ask a Clinician</span>
                        </h3>
                        <ul className="space-y-1 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] list-disc pl-5">
                          {msg.doctorQuestions.map((dq, i) => (
                            <li key={i}>{dq}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                      <div className="pt-3 border-t border-[#E5F0EE] dark:border-[#1E3235] space-y-2">
                        <div className="text-xs font-medium text-[#4D6B6E] dark:text-[#90AEB0]">
                          Continue exploring
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.followUpQuestions.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              disabled={aiDisabled}
                              onClick={() => void sendQuestion(fq)}
                              className="text-left px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] text-[#0B6E66] dark:text-[#5EEAD4] hover:bg-[#E6F6F3] dark:hover:bg-[#153133] disabled:opacity-50 transition-colors"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#DCEAE7] dark:border-[#1E3235] text-sm text-[#425E61] dark:text-[#A9C2C4]">
              <Loader2 className="w-4 h-4 animate-spin text-[#0D9488]" />
              <span>Preparing clear educational explanation...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#E5F0EE] dark:border-[#1E3235] flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              quotaExhausted
                ? 'Free AI limit reached — AI input paused'
                : 'Ask a health education question (e.g., What does insulin resistance mean?)'
            }
            disabled={quotaExhausted || !isOnline || !aiConfigured}
            maxLength={2000}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBE0DC] dark:border-[#2B4649] bg-[#F8FCFB] dark:bg-[#0D181A] text-sm text-[#0F2426] dark:text-white placeholder-[#708D8F] focus:outline-none focus:ring-2 focus:ring-[#0D9488] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={aiDisabled || input.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Ask Assistant</span>
          </button>
        </form>
      </div>
    </div>
  );
}
