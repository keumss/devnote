import { ArrowRight, FileText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Note, Section } from '../content';
import { getNotePath, getTopicHash } from '../navigation';

export interface ContinueTarget {
  note: Note;
  topicId?: string;
  topicTitle?: string;
}

interface LearningSectionCardProps {
  section: Section;
  index: number;
  isCurrentSection?: boolean;
  continueTarget?: ContinueTarget;
}

export default function LearningSectionCard({
  section,
  index,
  isCurrentSection = false,
  continueTarget,
}: LearningSectionCardProps) {
  const firstNote = section.notes[0];
  const targetNote = continueTarget?.note ?? firstNote;
  const isActive = isCurrentSection || Boolean(continueTarget);
  const targetTo = targetNote
    ? continueTarget?.topicId
      ? {
          pathname: getNotePath(section.id, targetNote.id),
          hash: getTopicHash(continueTarget.topicId),
        }
      : getNotePath(section.id, targetNote.id)
    : '#';
  const continueLabel = continueTarget
    ? (continueTarget.note.navigationLabel ?? continueTarget.note.displayTitle)
    : undefined;

  return (
    <article className="h-full">
      <Link
        to={targetTo}
        onMouseEnter={() => void targetNote?.preload().catch(() => {})}
        onFocus={() => void targetNote?.preload().catch(() => {})}
        className={`group flex h-full flex-col justify-between gap-3 rounded-xl border p-4 shadow-2xs transition-[color] hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950 ${
          isActive
            ? 'border-indigo-300 bg-indigo-50/70 ring-1 ring-indigo-400/30 dark:border-dark-indigo-500/60 dark:bg-dark-indigo-500/15 dark:ring-dark-indigo-500/30'
            : 'border-slate-200/90 bg-white hover:border-indigo-300 hover:bg-indigo-50/30 dark:border-dark-slate-800 dark:bg-surface-raised dark:hover:border-dark-indigo-500/50 dark:hover:bg-dark-indigo-500/10'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-[color] ${
                isActive
                  ? 'bg-indigo-600 text-white dark:bg-dark-indigo-500 dark:text-white'
                  : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-dark-slate-800 dark:text-dark-slate-300 dark:group-hover:bg-dark-indigo-500 dark:group-hover:text-white'
              }`}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <h4 className="min-w-0 flex-1 line-clamp-2 text-sm font-semibold leading-snug text-slate-800 transition-[color] group-hover:text-indigo-600 dark:text-dark-slate-100 dark:group-hover:text-dark-indigo-300">
              {section.title}
            </h4>
          </div>
          {continueLabel && (
            <p className="mt-2 truncate pl-9 text-xs font-medium text-indigo-700/90 dark:text-dark-indigo-300">
              이어서: {continueLabel}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-dark-slate-400">
              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-dark-slate-500" aria-hidden="true" />
              <span className="sr-only">노트 </span>
              {section.notes.length}개
            </span>
            {isActive && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-indigo-100/90 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-dark-indigo-500/20 dark:text-dark-indigo-300">
                <Sparkles className="h-3 w-3 shrink-0 text-indigo-500 dark:text-dark-indigo-300" aria-hidden="true" />
                학습 중
              </span>
            )}
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:text-dark-slate-500 dark:group-hover:text-dark-indigo-300"
            aria-hidden="true"
          />
        </div>
      </Link>
    </article>
  );
}
