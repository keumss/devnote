import { useEffect, useState } from 'react';
import { navData, navGroupData } from '../content';
import { Link } from 'react-router-dom';
import { BookOpen, Clock3, FileText, FolderKanban, Layers, Play, X } from 'lucide-react';
import Layout from './Layout';
import { getNotePath, getTopicHash } from '../navigation';
import { clearContinueLearningItem, getContinueLearningItem } from '../hooks/useContinueLearning';
import LearningSectionCard from './LearningSectionCard';

const totalNotes = navData.reduce((count, section) => count + section.notes.length, 0);
const indexedGroups = navGroupData.map((group, index) => ({
  group,
  stepNumber: String(index + 1).padStart(2, '0'),
  noteCount: group.sections.reduce((count, section) => count + section.notes.length, 0),
}));

function getContinueLearning() {
  const item = getContinueLearningItem();
  if (!item) return null;

  const section = navData.find(candidate => candidate.id === item.sectionId);
  const note = section?.notes.find(candidate => candidate.id === item.noteId);
  if (!section || !note) return null;

  return {
    section,
    note,
    topicId: item.topicId,
    topicTitle: item.topicTitle,
  };
}

export default function IndexPage() {
  const [continueLearning, setContinueLearning] = useState(() => getContinueLearning());
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'DevNote · 개발 학습 노트';
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === 'devnote-continue-learning') {
        setContinueLearning(getContinueLearning());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleClearContinueLearning = () => {
    clearContinueLearningItem();
    setContinueLearning(null);
  };

  const visibleGroups = selectedGroupId
    ? indexedGroups.filter(item => item.group.id === selectedGroupId)
    : indexedGroups;

  return (
    <Layout>
      <main className="flex-1 bg-slate-50 px-3 py-4 dark:bg-surface-canvas sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <section
            className="animate-page-enter-from-top mb-5 flex flex-col gap-3.5 border-b border-slate-200/80 pb-5 dark:border-dark-slate-800/80 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            aria-labelledby="index-page-title"
          >
            <div className="min-w-0 flex-1">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-indigo-600 dark:text-dark-indigo-400 sm:text-xs">
                <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                DEVNOTE ROADMAP
              </p>
              <h1 id="index-page-title" className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-dark-slate-100 sm:text-2xl">
                개발 학습 노트
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-dark-slate-400 sm:text-sm">
                체계적인 학습 순서에 따른 개발 기술 스택 로드맵을 탐색하세요.
              </p>
            </div>

            <dl className="grid w-full grid-cols-3 divide-x divide-slate-200/80 rounded-xl border border-slate-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-xs dark:divide-dark-slate-800/80 dark:border-dark-slate-800/80 dark:bg-surface-raised/80 sm:flex sm:w-auto sm:shrink-0">
              <div className="flex items-center justify-center gap-1.5 px-2 py-1.5 sm:justify-start sm:gap-2.5 sm:px-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-dark-indigo-500/15 dark:text-dark-indigo-400 sm:h-7 sm:w-7">
                  <FolderKanban className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <dt className="whitespace-nowrap text-[11px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-xs">학습 그룹</dt>
                  <dd className="text-xs font-bold text-slate-900 dark:text-dark-slate-100 sm:text-sm">{navGroupData.length}개</dd>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 px-2 py-1.5 sm:justify-start sm:gap-2.5 sm:px-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-dark-indigo-500/15 dark:text-dark-indigo-400 sm:h-7 sm:w-7">
                  <Layers className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <dt className="whitespace-nowrap text-[11px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-xs">학습 섹션</dt>
                  <dd className="text-xs font-bold text-slate-900 dark:text-dark-slate-100 sm:text-sm">{navData.length}개</dd>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 px-2 py-1.5 sm:justify-start sm:gap-2.5 sm:px-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-dark-indigo-500/15 dark:text-dark-indigo-400 sm:h-7 sm:w-7">
                  <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <dt className="whitespace-nowrap text-[11px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-xs">학습 노트</dt>
                  <dd className="text-xs font-bold text-slate-900 dark:text-dark-slate-100 sm:text-sm">{totalNotes}개</dd>
                </div>
              </div>
            </dl>
          </section>

          {continueLearning && (
            <section
              className="animate-page-enter mb-6 overflow-hidden rounded-xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-indigo-50/40 to-white p-4 shadow-xs dark:border-dark-indigo-500/25 dark:from-dark-indigo-500/15 dark:via-dark-indigo-500/5 dark:to-surface-raised sm:mb-7 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5"
              style={{ animationDelay: '0.04s' }}
              aria-labelledby="continue-learning-title"
            >
              <div className="min-w-0 flex-1">
                <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-indigo-600 dark:text-dark-indigo-300 sm:text-xs">
                  <Clock3 className="h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-dark-indigo-300" strokeWidth={2.5} aria-hidden="true" />
                  CONTINUE LEARNING
                </p>
                <h2 id="continue-learning-title" className="text-base font-bold tracking-tight text-slate-900 dark:text-dark-slate-100 sm:text-lg">
                  이어서 학습하기
                </h2>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-dark-slate-200 sm:text-sm">
                  {continueLearning.section.title} · {continueLearning.note.title}
                </p>
                {continueLearning.topicTitle && (
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-dark-slate-400">
                    <span className="shrink-0">마지막으로 읽은 토픽:</span>
                    <span className="max-w-full break-words rounded bg-indigo-100/80 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-dark-indigo-500/20 dark:text-dark-indigo-200">
                      {continueLearning.topicTitle}
                    </span>
                  </p>
                )}
              </div>
              <div className="mt-4 flex w-full items-center gap-2 sm:mt-0 sm:w-auto sm:shrink-0">
                <Link
                  to={{
                    pathname: getNotePath(continueLearning.section.id, continueLearning.note.id),
                    hash: continueLearning.topicId ? getTopicHash(continueLearning.topicId) : '',
                  }}
                  className="group inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-indigo-600 bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-2xs transition-[color] hover:border-indigo-700 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-dark-indigo-500 dark:bg-dark-indigo-500 dark:text-white dark:hover:border-dark-indigo-400 dark:hover:bg-dark-indigo-400 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950 sm:flex-initial sm:text-sm"
                >
                  이어서 읽기
                  <Play className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="currentColor" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleClearContinueLearning}
                  aria-label="이어서 학습하기 기록 지우기"
                  title="기록 지우기"
                  className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200/90 bg-white/90 text-slate-500 transition-[color] hover:border-slate-300 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-dark-slate-700/80 dark:bg-dark-slate-900/70 dark:text-dark-slate-400 dark:hover:bg-dark-slate-800 dark:hover:text-dark-slate-200 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          <section aria-labelledby="section-list-title">
            <div
              className="animate-page-enter mb-3.5 sm:mb-4"
              style={{ animationDelay: '0.06s' }}
            >
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-indigo-600 dark:text-dark-indigo-400 sm:text-xs">
                <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                ROADMAP BY GROUPS
              </p>
              <h2 id="section-list-title" className="text-lg font-bold tracking-tight text-slate-900 dark:text-dark-slate-100 sm:text-xl">
                학습 로드맵 둘러보기
              </h2>
            </div>

            {indexedGroups.length > 1 && (
              <div
                role="group"
                aria-label="학습 그룹 필터"
                className="mb-5 flex gap-2 overflow-x-auto pb-1 hide-scrollbar sm:mb-6 sm:flex-wrap sm:overflow-visible sm:pb-0"
              >
                <button
                  type="button"
                  aria-pressed={selectedGroupId === null}
                  onClick={() => setSelectedGroupId(null)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-[color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950 ${
                    selectedGroupId === null
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-dark-indigo-500 dark:bg-dark-indigo-500 dark:text-white'
                      : 'border-slate-200/90 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 dark:border-dark-slate-800 dark:bg-surface-raised dark:text-dark-slate-300 dark:hover:border-dark-indigo-500/50 dark:hover:text-dark-indigo-200'
                  }`}
                >
                  <span>전체</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                      selectedGroupId === null
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-dark-slate-800 dark:text-dark-slate-300'
                    }`}
                  >
                    {navData.length}
                  </span>
                </button>
                {indexedGroups.map(({ group }) => {
                  const isSelected = selectedGroupId === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedGroupId(prev => (prev === group.id ? null : group.id))}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-[color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white dark:border-dark-indigo-500 dark:bg-dark-indigo-500 dark:text-white'
                          : 'border-slate-200/90 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 dark:border-dark-slate-800 dark:bg-surface-raised dark:text-dark-slate-300 dark:hover:border-dark-indigo-500/50 dark:hover:text-dark-indigo-200'
                      }`}
                    >
                      <span>{group.title}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-dark-slate-800 dark:text-dark-slate-300'
                        }`}
                      >
                        {group.sections.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-5 sm:space-y-6">
              {visibleGroups.map(({ group, stepNumber, noteCount }, groupIdx) => (
                <section
                  key={group.id}
                  aria-labelledby={`group-title-${group.id}`}
                  className="animate-page-enter rounded-2xl border border-slate-200/80 bg-slate-100/65 p-4 dark:border-dark-slate-800/80 dark:bg-dark-slate-900/40 sm:p-5"
                  style={{ animationDelay: `${Math.min(groupIdx, 4) * 0.04}s` }}
                >
                  <div className="mb-4 flex flex-col gap-2 border-b border-slate-200/80 pb-3.5 dark:border-dark-slate-800/80 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-flex shrink-0 items-center rounded-md bg-indigo-100/90 px-2 py-0.5 text-[11px] font-bold tracking-wider text-indigo-700 dark:bg-dark-indigo-500/20 dark:text-dark-indigo-300"
                        >
                          STEP {stepNumber}
                        </span>
                        <h3
                          id={`group-title-${group.id}`}
                          className="text-base font-extrabold tracking-tight text-slate-900 dark:text-dark-slate-100 sm:text-lg"
                        >
                          {group.title}
                        </h3>
                      </div>
                      {group.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-dark-slate-400 sm:text-sm">
                          {group.description}
                        </p>
                      )}
                    </div>
                    <p className="inline-flex shrink-0 items-center self-start whitespace-nowrap rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-dark-slate-800 dark:bg-surface-raised/80 dark:text-dark-slate-300 sm:self-auto">
                      {group.sections.length}개 섹션 · {noteCount}개 노트
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {group.sections.map((section, idx) => (
                      <LearningSectionCard
                        key={section.id}
                        section={section}
                        index={idx}
                        continueTarget={
                          continueLearning?.section.id === section.id
                            ? {
                                note: continueLearning.note,
                                topicId: continueLearning.topicId,
                                topicTitle: continueLearning.topicTitle,
                              }
                            : undefined
                        }
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        </div>
      </main>
    </Layout>
  );
}
