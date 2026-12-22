import { useEffect, useState } from 'react';
import { navData, navGroupData } from '../content';
import { Link } from 'react-router-dom';
import { BookOpen, Clock3, FileText, FolderKanban, Layers, Play, X } from 'lucide-react';
import Layout from './Layout';
import { getNotePath, getTopicHash } from '../navigation';
import { clearContinueLearningItem, getContinueLearningItem } from '../hooks/useContinueLearning';
import LearningSectionCard from './LearningSectionCard';

const totalNotes = navData.reduce((count, section) => count + section.notes.length, 0);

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

  return (
    <Layout>
      <main className="flex-1 bg-slate-50 px-3 py-3.5 dark:bg-surface-canvas sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <section
            className="animate-page-enter-from-top mb-4 flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-dark-slate-800/80 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pb-5"
            aria-labelledby="index-page-title"
          >
            <div className="min-w-0 flex-1">
              <p className="mb-1 flex items-center gap-1.5 text-[9px] font-bold tracking-[0.18em] text-indigo-600 dark:text-dark-indigo-400 sm:text-[10px]">
                <BookOpen className="h-3.5 w-3.5" strokeWidth={2.5} />
                DEVNOTE ROADMAP
              </p>
              <h1 id="index-page-title" className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-dark-slate-100 sm:text-2xl whitespace-nowrap">
                개발 학습 노트
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-dark-slate-400 sm:text-sm">
                체계적인 학습 순서에 따른 개발 기술 스택 로드맵을 탐색하세요.
              </p>
            </div>

            <dl className="flex shrink-0 items-center divide-x divide-slate-200/80 rounded-xl border border-slate-200/80 bg-white/80 p-1 shadow-xs backdrop-blur-xs dark:divide-dark-slate-800/80 dark:border-dark-slate-800/80 dark:bg-dark-slate-900/50 text-xs sm:text-sm self-start sm:self-auto">
              <div className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2.5 sm:px-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 dark:bg-dark-indigo-500/10 text-indigo-600 dark:text-dark-indigo-400">
                  <FolderKanban className="h-4 w-4 shrink-0" />
                </div>
                <div>
                  <dt className="text-[9px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-[10px]">학습 그룹</dt>
                  <dd className="font-bold text-slate-900 dark:text-dark-slate-200">{navGroupData.length}개</dd>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2.5 sm:px-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 dark:bg-dark-indigo-500/10 text-indigo-600 dark:text-dark-indigo-400">
                  <Layers className="h-4 w-4 shrink-0" />
                </div>
                <div>
                  <dt className="text-[9px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-[10px]">학습 섹션</dt>
                  <dd className="font-bold text-slate-900 dark:text-dark-slate-200">{navData.length}개</dd>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1.5 sm:gap-2.5 sm:px-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 dark:bg-dark-indigo-500/10 text-indigo-600 dark:text-dark-indigo-400">
                  <FileText className="h-4 w-4 shrink-0" />
                </div>
                <div>
                  <dt className="text-[9px] font-semibold text-slate-500 dark:text-dark-slate-400 sm:text-[10px]">학습 노트</dt>
                  <dd className="font-bold text-slate-900 dark:text-dark-slate-200">{totalNotes}개</dd>
                </div>
              </div>
            </dl>
          </section>

          {continueLearning && (
            <section
              className="animate-page-enter mb-5 overflow-hidden rounded-xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-indigo-50/40 to-white p-4 shadow-xs dark:border-dark-indigo-500/20 dark:from-dark-indigo-500/15 dark:via-dark-indigo-500/5 dark:to-dark-slate-900/60 sm:mb-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5"
              style={{ animationDelay: '0.05s' }}
              aria-labelledby="continue-learning-title"
            >
              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-indigo-600 dark:text-dark-indigo-300">
                  <Clock3 className="h-3.5 w-3.5 text-indigo-500 animate-pulse" strokeWidth={2.5} />
                  CONTINUE LEARNING
                </p>
                <h2 id="continue-learning-title" className="text-base font-bold tracking-tight text-slate-900 dark:text-dark-slate-200 sm:text-lg">
                  이어서 학습하기
                </h2>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-dark-slate-200 sm:text-sm">
                  {continueLearning.section.title} · {continueLearning.note.title}
                </p>
                {continueLearning.topicTitle && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-dark-slate-400 flex items-center gap-1.5">
                    <span>마지막으로 읽은 토픽:</span>
                    <span className="font-medium text-indigo-700 dark:text-dark-indigo-300 bg-indigo-100/60 dark:bg-dark-indigo-500/20 px-2 py-0.5 rounded text-[11px]">
                      {continueLearning.topicTitle}
                    </span>
                  </p>
                )}
              </div>
              <div className="mt-3.5 flex items-center gap-2 sm:mt-0 sm:shrink-0">
                <Link
                  to={{
                    pathname: getNotePath(continueLearning.section.id, continueLearning.note.id),
                    hash: continueLearning.topicId ? getTopicHash(continueLearning.topicId) : '',
                  }}
                  className="group inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 transition-[color] hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-dark-indigo-400/20 dark:bg-dark-indigo-500/15 dark:text-dark-indigo-200 dark:hover:bg-dark-indigo-500/25 dark:focus-visible:ring-dark-indigo-400 dark:focus-visible:ring-offset-dark-slate-950 sm:text-sm shadow-2xs"
                >
                  이어서 읽기
                  <Play className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="currentColor" />
                </Link>
                <button
                  type="button"
                  onClick={handleClearContinueLearning}
                  aria-label="이어서 학습하기 기록 지우기"
                  title="기록 지우기"
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-400 transition-[color] hover:border-slate-300 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-dark-slate-700/80 dark:bg-dark-slate-900/60 dark:text-dark-slate-400 dark:hover:bg-dark-slate-800 dark:hover:text-dark-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          <section aria-labelledby="section-list-title">
            <div
              className="animate-page-enter mb-4 flex items-end justify-between gap-4 sm:mb-6"
              style={{ animationDelay: '0.1s' }}
            >
              <div>
                <p className="mb-0.5 flex items-center gap-1 text-[9px] font-bold tracking-[0.16em] text-indigo-600 dark:text-dark-indigo-400 sm:mb-1 sm:gap-1.5 sm:text-[10px]">
                  <Layers className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
                  ROADMAP BY GROUPS
                </p>
                <h2 id="section-list-title" className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-dark-slate-200 sm:mt-1 sm:text-xl">
                  학습 로드맵 둘러보기
                </h2>
              </div>
              <p className="hidden text-sm text-slate-500 dark:text-dark-slate-400 sm:block">
                {navGroupData.length}개 그룹 · {totalNotes}개의 노트
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6">
              {navGroupData.map((group, groupIdx) => (
                <div
                  key={group.id}
                  className="animate-page-enter flex flex-col rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 shadow-2xs dark:border-dark-slate-800 dark:bg-dark-slate-900/40 sm:p-5"
                  style={{ animationDelay: `${0.05 * groupIdx}s` }}
                >
                  <div className="mb-3.5 flex flex-col gap-1 border-b border-slate-200/80 pb-3 dark:border-dark-slate-800/80">
                    <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-dark-slate-100">
                      {group.title}
                    </h3>
                    {group.description && (
                      <p className="text-xs text-slate-500 dark:text-dark-slate-400">
                        {group.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {group.sections.map((section, idx) => (
                      <LearningSectionCard
                        key={section.id}
                        section={section}
                        index={idx}
                        isCurrentSection={continueLearning?.section.id === section.id}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </Layout>
  );
}
