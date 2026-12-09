import { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Download,
  HelpCircle,
  Layers,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import type { StudyBridge } from "../types";
import { downloadBridgeMarkdown } from "../utils/exportMarkdown";

interface BridgeViewProps {
  bridge: StudyBridge | null;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onSaveBridge: () => void;
  onStartTutor: () => void;
  onStartQuiz: () => void;
  onSelectSample: (topic: string) => void;
}

const WELCOME_IMAGE = "/src/assets/images/hero_edubridge_study_1796803649965.jpg";

export default function BridgeView({
  bridge,
  isLoading,
  error,
  isSaved,
  onSaveBridge,
  onStartTutor,
  onStartQuiz,
  onSelectSample,
}: BridgeViewProps) {
  const [imageError, setImageError] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [learnerAnswer, setLearnerAnswer] = useState("");

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <div className="space-y-6 animate-pulse">
          <div className="space-y-2">
            <div className="h-4 w-48 rounded bg-slate-200" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
          </div>
          <div className="h-20 w-full rounded-lg bg-slate-100" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-28 rounded-lg bg-slate-100" />
            <div className="h-28 rounded-lg bg-slate-100" />
          </div>
          <div className="space-y-3">
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="h-24 rounded-lg bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-6 text-slate-900"
      >
        <div className="flex items-start gap-3">
          <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-red-900">
              Could not generate study bridge
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!bridge) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="relative h-64 w-full overflow-hidden bg-slate-100 sm:h-72">
          {!imageError ? (
            <img
              src={WELCOME_IMAGE}
              alt="Sunlit study desk with refracting prism and layered notebooks"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 p-6 text-center">
              <BookOpen className="mb-3 h-10 w-10 text-sky-700" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-slate-900">
                EduBridge AI Study Workspace
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
              Bridge any concept to your exact level and language
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-100">
              Enter a topic or paste dense textbook notes on the right to build prerequisite refreshers,
              step-by-step explanations, analogies, and practice checks.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-6">
              <p className="font-display text-sm font-semibold text-slate-900">
                01. Prerequisite Refreshers
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Spots the foundational ideas needed before tackling new material so gaps never block progress.
              </p>
            </div>
            <div className="p-6">
              <p className="font-display text-sm font-semibold text-slate-900">
                02. Scaffolded Steps
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Breaks ideas into progressive stages paired with concrete examples and everyday analogies.
              </p>
            </div>
            <div className="p-6">
              <p className="font-display text-sm font-semibold text-slate-900">
                03. Active Recall & Tutor
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Switches seamlessly into Socratic tutoring or diagnostic quizzes grounded in the same guide.
              </p>
            </div>
          </div>

          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">
              Try a sample study bridge
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "Cellular Respiration & ATP",
                "Quadratic Equations & Vertex Form",
                "Supply, Demand & Price Equilibrium",
                "How Transformers Work in AI",
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{bridge.targetLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{bridge.language}</span>
              <span aria-hidden="true">·</span>
              <span>{bridge.focus}</span>
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
              {bridge.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveBridge}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                isSaved
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4 text-slate-500" aria-hidden="true" />
              )}
              <span>{isSaved ? "Saved" : "Save Guide"}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadBridgeMarkdown(bridge)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Export .md</span>
            </button>
          </div>
        </div>

        <p className="mt-5 text-base leading-relaxed text-slate-700">{bridge.summary}</p>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onStartTutor}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Ask Guided Tutor</span>
          </button>
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <CheckCircle2 className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <span>Take Practice Quiz</span>
          </button>
        </div>
      </div>

      {bridge.prerequisiteBridge.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Prerequisite Bridge
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Foundational ideas that make this topic click quickly.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {bridge.prerequisiteBridge.map((prereq, idx) => (
              <div
                key={`${prereq.concept}-${idx}`}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
              >
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  {prereq.concept}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {prereq.quickRefresher}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Why it matters: {prereq.whyItMatters}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Step-by-Step Breakdown
        </h2>
        <div className="mt-5 divide-y divide-slate-200">
          {bridge.steps.map((step) => (
            <div key={step.stepNumber} className="py-5 first:pt-0 last:pb-0">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-xs font-medium text-sky-700">
                  {String(step.stepNumber).padStart(2, "0")}
                </span>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {step.heading}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:pl-7">
                {step.explanation}
              </p>
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 sm:ml-7">
                <span className="font-medium text-slate-900">Worked Example: </span>
                {step.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-sky-700" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Real-World Analogy: {bridge.realWorldAnalogy.title}
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {bridge.realWorldAnalogy.analogy}
        </p>
        <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
          <span className="font-medium text-slate-900">How it maps back: </span>
          {bridge.realWorldAnalogy.connection}
        </p>
      </section>

      {bridge.keyTerms.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Key Vocabulary
          </h2>
          <div className="mt-4 divide-y divide-slate-200">
            {bridge.keyTerms.map((termItem, idx) => (
              <div
                key={`${termItem.term}-${idx}`}
                className="grid grid-cols-1 gap-2 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-6"
              >
                <div className="sm:col-span-4">
                  <p className="font-display text-sm font-semibold text-slate-900">
                    {termItem.term}
                  </p>
                </div>
                <div className="space-y-1 sm:col-span-8">
                  <p className="text-sm leading-relaxed text-slate-700">{termItem.definition}</p>
                  <p className="text-xs leading-relaxed text-slate-500">
                    In context: {termItem.simpleUsage}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Active Recall Check
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-800">
          {bridge.checkQuestion.prompt}
        </p>

        <textarea
          value={learnerAnswer}
          onChange={(e) => setLearnerAnswer(e.target.value)}
          rows={3}
          placeholder="Draft your explanation in your own words..."
          className="mt-4 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>
          <button
            type="button"
            onClick={() => setShowSampleAnswer((prev) => !prev)}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50"
          >
            {showSampleAnswer ? "Hide Sample Answer" : "Reveal Sample Answer"}
          </button>
        </div>

        {showHint && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950">
            <span className="font-medium">Hint: </span>
            {bridge.checkQuestion.hint}
          </div>
        )}

        {showSampleAnswer && (
          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-950">
            <span className="font-medium">Sample Answer: </span>
            {bridge.checkQuestion.sampleAnswer}
          </div>
        )}
      </section>
    </article>
  );
}
