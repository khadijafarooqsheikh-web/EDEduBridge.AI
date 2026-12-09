import { useState } from "react";
import { CheckCircle2, HelpCircle, RefreshCw, XCircle } from "lucide-react";
import type { PracticeQuiz, StudyBridge, TargetLevel } from "../types";

interface QuizViewProps {
  activeBridge: StudyBridge | null;
  topic: string;
  targetLevel: TargetLevel;
  language: string;
}

export default function QuizView({
  activeBridge,
  topic,
  targetLevel,
  language,
}: QuizViewProps) {
  const [quiz, setQuiz] = useState<PracticeQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [questionCount, setQuestionCount] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveTopic = activeBridge?.topic || topic.trim();

  async function generateQuiz() {
    if (!effectiveTopic) {
      setError("Enter a topic in the study controls panel before generating a quiz.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSubmitted(false);
    setAnswers({});

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: effectiveTopic,
          contextSummary: activeBridge ? `${activeBridge.title}: ${activeBridge.summary}` : "",
          targetLevel: activeBridge?.targetLevel || targetLevel,
          language: activeBridge?.language || language,
          questionCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to generate quiz.");
      }
      setQuiz(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate quiz.");
    } finally {
      setIsLoading(false);
    }
  }

  const totalQuestions = quiz?.questions.length ?? 0;
  const answeredCount = Object.keys(answers).length;
  const correctCount = quiz
    ? quiz.questions.reduce(
        (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      )
    : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Diagnostic Practice Quiz
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {effectiveTopic
                ? `${effectiveTopic} · ${activeBridge?.targetLevel || targetLevel} · ${
                    activeBridge?.language || language
                  }`
                : "Select or enter a topic on the right to build a quiz"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Questions</span>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={6}>6</option>
              </select>
            </label>

            <button
              type="button"
              onClick={generateQuiz}
              disabled={isLoading || !effectiveTopic}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{quiz ? "New Quiz" : "Generate Quiz"}</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-800"
        >
          <div className="flex items-center gap-2 font-medium">
            <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-4 animate-pulse">
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="h-24 rounded-lg bg-slate-100" />
          </div>
        </div>
      )}

      {!isLoading && quiz && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {quiz.quizTitle}
            </h3>
            {submitted ? (
              <span className="font-mono-tabular text-sm font-medium text-slate-900">
                Score: {correctCount} / {totalQuestions} (
                {Math.round((correctCount / Math.max(1, totalQuestions)) * 100)}%)
              </span>
            ) : (
              <span className="font-mono-tabular text-xs text-slate-500">
                {answeredCount} of {totalQuestions} answered
              </span>
            )}
          </div>

          <div className="mt-6 space-y-6">
            {quiz.questions.map((q, qIdx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular">
                      Question {qIdx + 1} of {totalQuestions}
                    </span>
                    <span>{q.conceptTag}</span>
                  </div>

                  <p className="mt-2 font-display text-sm font-semibold leading-relaxed text-slate-900">
                    {q.question}
                  </p>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = selected === optIdx;
                      const isRightOption = q.correctIndex === optIdx;

                      let btnStyle =
                        "border-slate-200 bg-white text-slate-800 hover:bg-slate-50";
                      if (submitted) {
                        if (isRightOption) {
                          btnStyle =
                            "border-emerald-300 bg-emerald-50 text-emerald-950 font-medium";
                        } else if (isPicked && !isRightOption) {
                          btnStyle = "border-red-300 bg-red-50 text-red-900";
                        } else {
                          btnStyle = "border-slate-200 bg-slate-50/50 text-slate-500";
                        }
                      } else if (isPicked) {
                        btnStyle =
                          "border-sky-600 bg-sky-50 text-sky-950 font-medium";
                      }

                      return (
                        <button
                          key={`${q.id}-${optIdx}`}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {submitted && isRightOption && (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-emerald-700"
                              aria-label="Correct option"
                            />
                          )}
                          {submitted && isPicked && !isRightOption && (
                            <XCircle
                              className="h-4 w-4 shrink-0 text-red-600"
                              aria-label="Incorrect selection"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div
                      className={`mt-4 rounded-lg border p-3.5 text-xs leading-relaxed ${
                        isCorrect
                          ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect ? "Correct: " : "Explanation: "}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
            {!submitted ? (
              <button
                type="button"
                disabled={answeredCount < totalQuestions}
                onClick={() => setSubmitted(true)}
                className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Check Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
              >
                Retry Same Quiz
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
