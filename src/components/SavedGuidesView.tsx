import { BookOpen, Download, Trash2 } from "lucide-react";
import type { StudyBridge } from "../types";
import { downloadBridgeMarkdown } from "../utils/exportMarkdown";

interface SavedGuidesViewProps {
  guides: StudyBridge[];
  onOpenGuide: (guide: StudyBridge) => void;
  onDeleteGuide: (id: string) => void;
}

export default function SavedGuidesView({
  guides,
  onOpenGuide,
  onDeleteGuide,
}: SavedGuidesViewProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Saved Study Guides
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Stored locally in your browser for quick revision and Markdown export.
        </p>
      </div>

      {guides.length === 0 ? (
        <div className="py-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 font-display text-sm font-semibold text-slate-900">
            No saved guides yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Generate a concept bridge and click Save Guide to build your personal library.
          </p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-200">
          {guides.map((guide) => {
            const id = guide.id || guide.title;
            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <button
                    type="button"
                    onClick={() => onOpenGuide(guide)}
                    className="text-left font-display text-base font-semibold text-slate-900 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    {guide.title}
                  </button>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{guide.targetLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.steps.length} steps</span>
                    {guide.createdAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(guide.createdAt).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenGuide(guide)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBridgeMarkdown(guide)}
                    aria-label={`Export ${guide.title} as Markdown`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGuide(id)}
                    aria-label={`Delete ${guide.title}`}
                    className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
