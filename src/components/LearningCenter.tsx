import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
  RotateCw,
} from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import {
  CATEGORY_QUIZZES,
  FLASHCARDS,
  LEARNING_ARTICLES,
  LEARNING_CATEGORIES,
} from '../data/educationContent';

export function LearningCenter() {
  const {
    exploredFlashcards,
    markFlashcardExplored,
    readArticles,
    markArticleRead,
    quizAttempts,
    recordQuizAttempt,
    openAssistantWithTopic,
  } = useMediBridge();

  const [selectedCategory, setSelectedCategory] = useState<string>('nutrition');
  const [subTab, setSubTab] = useState<'flashcards' | 'articles' | 'quiz'>('flashcards');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [imgError, setImgError] = useState(false);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const categoryCards = FLASHCARDS.filter((f) => f.categoryId === selectedCategory);
  const categoryArticles = LEARNING_ARTICLES.filter((a) => a.categoryId === selectedCategory);
  const activeQuiz = CATEGORY_QUIZZES.find((q) => q.categoryId === selectedCategory);
  const activeCategoryMeta =
    LEARNING_CATEGORIES.find((c) => c.id === selectedCategory) ?? LEARNING_CATEGORIES[0];

  const toggleFlip = (cardId: string) => {
    setFlippedIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    markFlashcardExplored(cardId);
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    let score = 0;
    for (const q of activeQuiz.questions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    }
    setQuizSubmitted(true);
    recordQuizAttempt({
      id: `${Date.now()}`,
      categoryId: activeQuiz.categoryId,
      categoryTitle: activeQuiz.title,
      score,
      total: activeQuiz.questions.length,
      completedAt: new Date().toISOString(),
    });
  };

  const currentScore = activeQuiz
    ? activeQuiz.questions.reduce(
        (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl overflow-hidden">
        <div className="lg:col-span-8 p-6 space-y-3 flex flex-col justify-center">
          <div className="text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4]">
            Health Learning Center
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0F2426] dark:text-white">
            Build everyday health literacy step by step
          </h1>
          <p className="text-sm text-[#425E61] dark:text-[#A9C2C4] max-w-2xl">
            Explore beginner-friendly flashcards, short evidence-informed articles, and knowledge-check quizzes across 8 core health categories. Progress reflects your actual activity.
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono tabular-nums text-[#365356] dark:text-[#B5CECF]">
            <span>
              {exploredFlashcards.length}/{FLASHCARDS.length} flashcards explored
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {readArticles.length}/{LEARNING_ARTICLES.length} articles read
            </span>
            <span aria-hidden="true">·</span>
            <span>{quizAttempts.length} quizzes completed</span>
          </div>
        </div>
        <div className="lg:col-span-4 min-h-[160px] bg-[#EAF7F4] dark:bg-[#153133]">
          {!imgError ? (
            <img
              src="/src/assets/images/medibridge_learning_botanical_1797093021946.jpg"
              alt="Open health notebook with chamomile and mint"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4]">
              Evidence-Informed Learning Library
            </div>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {LEARNING_CATEGORIES.map((cat) => {
          const active = cat.id === selectedCategory;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0D9488] border-[#0D9488] text-white'
                  : 'bg-white dark:bg-[#122022] border-[#DCEAE7] dark:border-[#1E3235] text-[#365356] dark:text-[#A9C2C4] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]'
              }`}
            >
              {cat.title}
            </button>
          );
        })}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F2426] dark:text-white">
            {activeCategoryMeta.title}
          </h2>
          <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
            {activeCategoryMeta.description}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E8F3F1] dark:bg-[#132426] border border-[#D4E6E2] dark:border-[#1E3235]">
          <button
            type="button"
            onClick={() => setSubTab('flashcards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'flashcards'
                ? 'bg-white text-[#0B6E66] shadow-sm dark:bg-[#1C3538] dark:text-[#5EEAD4]'
                : 'text-[#425E61] dark:text-[#90AEB0]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards ({categoryCards.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('articles')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'articles'
                ? 'bg-white text-[#0B6E66] shadow-sm dark:bg-[#1C3538] dark:text-[#5EEAD4]'
                : 'text-[#425E61] dark:text-[#90AEB0]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Articles ({categoryArticles.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'quiz'
                ? 'bg-white text-[#0B6E66] shadow-sm dark:bg-[#1C3538] dark:text-[#5EEAD4]'
                : 'text-[#425E61] dark:text-[#90AEB0]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Quiz</span>
          </button>
        </div>
      </div>

      {/* Flashcards Tab */}
      {subTab === 'flashcards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categoryCards.map((card) => {
            const flipped = Boolean(flippedIds[card.id]);
            const explored = exploredFlashcards.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleFlip(card.id)}
                className={`text-left min-h-[210px] rounded-2xl border p-5 flex flex-col justify-between transition-colors ${
                  flipped
                    ? 'bg-[#EAF7F4] border-[#8DD3C7] dark:bg-[#153133] dark:border-[#28595C]'
                    : 'bg-white border-[#DCEAE7] hover:border-[#0D9488] dark:bg-[#122022] dark:border-[#1E3235]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                  <span>{flipped ? 'Plain-Language Explanation' : 'Concept Card'}</span>
                  <span className="inline-flex items-center gap-1">
                    {explored && <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />}
                    <RotateCw className="w-3.5 h-3.5" />
                  </span>
                </div>

                {!flipped ? (
                  <div className="my-auto py-4">
                    <h3 className="font-display text-lg font-bold text-[#0F2426] dark:text-white">
                      {card.term}
                    </h3>
                    <p className="mt-2 text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                      Click to reveal explanation
                    </p>
                  </div>
                ) : (
                  <div className="my-auto py-2 space-y-2">
                    <p className="text-sm text-[#173032] dark:text-[#DCEBEC] leading-relaxed">
                      {card.plainSummary}
                    </p>
                    <p className="text-xs text-[#0B6E66] dark:text-[#5EEAD4]">
                      Example: {card.exampleOrContext}
                    </p>
                  </div>
                )}

                <div className="text-[11px] font-medium text-[#0D9488] dark:text-[#5EEAD4]">
                  {flipped ? 'Click to flip back' : 'Tap to flip'}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Articles Tab */}
      {subTab === 'articles' && (
        <div className="space-y-4">
          {categoryArticles.map((article) => {
            const isRead = readArticles.includes(article.id);
            return (
              <article
                key={article.id}
                className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                  <span>
                    {activeCategoryMeta.title} · {article.readTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => markArticleRead(article.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium border ${
                      isRead
                        ? 'bg-[#E6F6F3] border-[#8DD3C7] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                        : 'border-[#DCEAE7] dark:border-[#1E3235] hover:bg-[#F1F8F6]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isRead ? 'Completed' : 'Mark as Read'}</span>
                  </button>
                </div>

                <h3 className="font-display text-xl font-bold text-[#0F2426] dark:text-white">
                  {article.title}
                </h3>

                <div className="space-y-3 text-sm text-[#284245] dark:text-[#C8DFDF] leading-relaxed max-w-3xl">
                  {article.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#F8FCFB] dark:bg-[#0E1A1C] border border-[#E5F0EE] dark:border-[#1E3235] space-y-2">
                  <h4 className="text-xs font-semibold text-[#0F2426] dark:text-white">
                    Key Takeaways
                  </h4>
                  <ul className="list-disc pl-5 text-xs sm:text-sm text-[#365356] dark:text-[#B5CECF] space-y-1">
                    {article.takeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5F0EE] dark:border-[#1E3235]">
                  <span className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                    Suggested next topic: <strong>{article.suggestedNextTopic}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openAssistantWithTopic(`Explain ${article.suggestedNextTopic} in simple terms`)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] dark:text-[#5EEAD4] hover:underline"
                  >
                    <span>Explore with AI Assistant</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quiz Tab */}
      {subTab === 'quiz' && activeQuiz && (
        <div className="bg-white dark:bg-[#122022] border border-[#DCEAE7] dark:border-[#1E3235] rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5F0EE] dark:border-[#1E3235]">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#0F2426] dark:text-white">
                {activeQuiz.title}
              </h3>
              <p className="text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
                Select one answer per question and submit to review explanations.
              </p>
            </div>
            {quizSubmitted && (
              <div className="px-3.5 py-1.5 rounded-xl bg-[#E6F6F3] dark:bg-[#153133] text-sm font-mono font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                Score: {currentScore} / {activeQuiz.questions.length}
              </div>
            )}
          </div>

          <div className="space-y-6">
            {activeQuiz.questions.map((q, qIdx) => {
              const chosen = selectedAnswers[q.id];
              return (
                <div key={q.id} className="space-y-3">
                  <p className="text-sm font-semibold text-[#0F2426] dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = chosen === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      let optionStyle =
                        'bg-[#F8FCFB] border-[#DCEAE7] text-[#173032] hover:bg-[#EFF8F6] dark:bg-[#0E1A1C] dark:border-[#1E3235] dark:text-[#DCEBEC]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          optionStyle =
                            'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200';
                        } else if (isChosen && !isCorrect) {
                          optionStyle =
                            'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/40 dark:border-red-700 dark:text-red-200';
                        }
                      } else if (isChosen) {
                        optionStyle =
                          'bg-[#E6F6F3] border-[#0D9488] text-[#0B6E66] dark:bg-[#153133] dark:border-[#5EEAD4] dark:text-[#5EEAD4]';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${optionStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs sm:text-sm text-[#425E61] dark:text-[#A9C2C4] bg-[#F8FCFB] dark:bg-[#0E1A1C] p-3 rounded-xl border border-[#E5F0EE] dark:border-[#1E3235]">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(selectedAnswers).length < activeQuiz.questions.length}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Submit Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#DCEAE7] dark:border-[#1E3235] hover:bg-[#F1F8F6] dark:hover:bg-[#162628]"
              >
                Retake Quiz
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
