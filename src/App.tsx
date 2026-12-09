/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import BridgeView from "./components/BridgeView";
import QuizView from "./components/QuizView";
import SavedGuidesView from "./components/SavedGuidesView";
import TutorView from "./components/TutorView";
import type {
  LearningFocus,
  StudyBridge,
  TargetLevel,
  WorkspaceTab,
} from "./types";

const STORAGE_KEY = "edubridge_saved_guides_v1";

const LEVELS: TargetLevel[] = [
  "Elementary (Grades 3-5)",
  "Middle School (Grades 6-8)",
  "High School (Grades 9-12)",
  "University & Adult",
];

const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "Arabic",
  "Urdu",
  "Mandarin Chinese",
  "Hindi",
  "Portuguese",
];

const FOCUSES: LearningFocus[] = [
  "Conceptual Clarity",
  "Step-by-Step Problem Solving",
  "Exam Readiness",
  "Real-World Applications",
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("bridge");
  const [topic, setTopic] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [targetLevel, setTargetLevel] = useState<TargetLevel>("High School (Grades 9-12)");
  const [language, setLanguage] = useState("English");
  const [focus, setFocus] = useState<LearningFocus>("Conceptual Clarity");

  const [activeBridge, setActiveBridge] = useState<StudyBridge | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [bridgeError, setBridgeError] = useState<string | null>(null);

  const [savedGuides, setSavedGuides] = useState<StudyBridge[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudyBridge[]) : [];
    } catch {
      return [];
    }
  });

  const topicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGuides));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedGuides]);

  async function generateBridge(overrideTopic?: string) {
    const queryTopic = (overrideTopic ?? topic).trim();
    const querySource = sourceText.trim();

    if (!queryTopic && !querySource) {
      setBridgeError("Please enter a topic or paste study material to generate a bridge.");
      return;
    }

    setActiveTab("bridge");
    setIsGenerating(true);
    setBridgeError(null);

    try {
      const res = await fetch("/api/bridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: queryTopic,
          sourceText: querySource,
          targetLevel,
          language,
          focus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to build study bridge.");
      }

      const fullBridge: StudyBridge = {
        ...data,
        id: `bridge-${Date.now()}`,
        createdAt: new Date().toISOString(),
        topic: queryTopic || data.title,
        targetLevel,
        language,
        focus,
      };
      setActiveBridge(fullBridge);
    } catch (err) {
      setBridgeError(err instanceof Error ? err.message : "Request failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    generateBridge();
  }

  function handleSelectSample(sampleTopic: string) {
    setTopic(sampleTopic);
    generateBridge(sampleTopic);
  }

  function handleNewBridge() {
    setActiveTab("bridge");
    setActiveBridge(null);
    setBridgeError(null);
    setTopic("");
    setSourceText("");
    topicInputRef.current?.focus();
  }

  const isCurrentSaved = Boolean(
    activeBridge?.id && savedGuides.some((g) => g.id === activeBridge.id)
  );

  function handleSaveCurrentBridge() {
    if (!activeBridge) return;
    if (isCurrentSaved) return;
    const id = activeBridge.id || `bridge-${Date.now()}`;
    setSavedGuides((prev) => [{ ...activeBridge, id }, ...prev]);
  }

  function handleDeleteGuide(id: string) {
    setSavedGuides((prev) => prev.filter((g) => (g.id || g.title) !== id));
  }

  function handleOpenGuide(guide: StudyBridge) {
    setActiveBridge(guide);
    setTopic(guide.topic);
    setTargetLevel(guide.targetLevel);
    setLanguage(guide.language);
    setFocus(guide.focus);
    setBridgeError(null);
    setActiveTab("bridge");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("bridge");
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            EduBridge AI
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Workspace views">
            {(
              [
                { id: "bridge", label: "Concept Bridge" },
                { id: "tutor", label: "Tutor" },
                { id: "quiz", label: "Practice Quiz" },
                { id: "saved", label: "Saved Guides" },
              ] as const
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setActiveTab(navItem.id)}
                className={`border-b-2 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === navItem.id
                    ? "border-sky-700 text-slate-900"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewBridge}
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              New Bridge
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-slate-200 bg-white px-6 py-2 md:hidden">
        <div className="flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: "bridge", label: "Concept Bridge" },
              { id: "tutor", label: "Tutor" },
              { id: "quiz", label: "Practice Quiz" },
              { id: "saved", label: "Saved Guides" },
            ] as const
          ).map((navItem) => (
            <button
              key={navItem.id}
              type="button"
              onClick={() => setActiveTab(navItem.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === navItem.id
                  ? "bg-sky-50 text-sky-900"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {navItem.label}
            </button>
          ))}
        </div>
      </div>

      <main
        id="top"
        className="mx-auto grid max-w-[1360px] grid-cols-1 items-start gap-8 px-6 py-8 lg:grid-cols-12"
      >
        <section className="lg:col-span-8">
          {activeTab === "bridge" && (
            <BridgeView
              bridge={activeBridge}
              isLoading={isGenerating}
              error={bridgeError}
              isSaved={isCurrentSaved}
              onSaveBridge={handleSaveCurrentBridge}
              onStartTutor={() => setActiveTab("tutor")}
              onStartQuiz={() => setActiveTab("quiz")}
              onSelectSample={handleSelectSample}
            />
          )}

          {activeTab === "tutor" && (
            <TutorView
              activeBridge={activeBridge}
              topic={topic}
              targetLevel={targetLevel}
              language={language}
            />
          )}

          {activeTab === "quiz" && (
            <QuizView
              activeBridge={activeBridge}
              topic={topic}
              targetLevel={targetLevel}
              language={language}
            />
          )}

          {activeTab === "saved" && (
            <SavedGuidesView
              guides={savedGuides}
              onOpenGuide={handleOpenGuide}
              onDeleteGuide={handleDeleteGuide}
            />
          )}
        </section>

        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <form
            onSubmit={handleFormSubmit}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="font-display text-base font-semibold text-slate-900">
              Study Bridge Controls
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Customize the reading level, language, and focus to adapt any concept.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="topic-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Topic or Concept
                </label>
                <input
                  ref={topicInputRef}
                  id="topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, Bayes Theorem, Recursion"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="source-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Optional Study Material or Notes
                </label>
                <textarea
                  id="source-input"
                  rows={4}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Paste textbook paragraphs, lecture notes, or a tricky homework prompt..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <label
                    htmlFor="level-select"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Target Reading Level
                  </label>
                  <select
                    id="level-select"
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value as TargetLevel)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="language-select"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Output Language
                  </label>
                  <select
                    id="language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="focus-select"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Learning Focus
                  </label>
                  <select
                    id="focus-select"
                    value={focus}
                    onChange={(e) => setFocus(e.target.value as LearningFocus)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                  >
                    {FOCUSES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{isGenerating ? "Building Study Bridge..." : "Generate Study Bridge"}</span>
                {!isGenerating && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </form>
        </aside>
      </main>
    </div>
  );
}
