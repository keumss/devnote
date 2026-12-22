import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import NavigationButton from './NavigationButton';
import TopNoteNavigation from './TopNoteNavigation';
import SidebarNav from './SidebarNav';
import TopicNav from './TopicNav';
import Layout from './Layout';
import { navData, type Note, type NoteTopic, type Section } from '../content';
import { mdxComponents } from './MdxContent';
import { BookOpen, ListTree } from 'lucide-react';
import { getNotePath, getHashTarget, getTopicHash, resolveNote } from '../navigation';
import { saveContinueLearningItem } from '../hooks/useContinueLearning';
import { useReadingTopic } from '../hooks/useReadingTopic';

const READING_SAVE_DELAY = 800;

function useNoteTopics(note: Note, retryCount: number) {
  const [topics, setTopics] = useState<NoteTopic[]>([]);

  useEffect(() => {
    let isCurrent = true;
    setTopics([]);
    void note.loadTopics().then(loadedTopics => {
      if (isCurrent) setTopics(loadedTopics);
    }).catch(() => {
      if (isCurrent) setTopics([]);
    });
    return () => {
      isCurrent = false;
    };
  }, [note, retryCount]);

  return topics;
}

function ScrollToTopic({ hash, navigationKey }: { hash: string; navigationKey: string }) {
  useEffect(() => {
    const targetId = getHashTarget(hash);
    if (!targetId) {
      window.scrollTo(0, 0);
      return;
    }

    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(targetId)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [hash, navigationKey]);

  return null;
}

function NoteLoader() {
  return (
    <div className="space-y-4 py-4" role="status" aria-label="노트 불러오는 중">
      <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-dark-slate-800" />
      <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-dark-slate-900" />
      <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-dark-slate-900" />
    </div>
  );
}

const allNotes = navData.flatMap(section => (
  section.notes.map(note => ({
    sectionId: section.id,
    sectionTitle: section.title,
    note,
  }))
));

function NotePageContent({
  activeSection,
  activeNote,
}: {
  activeSection: Section;
  activeNote: Note;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const contentRootRef = useRef<HTMLElement>(null);

  const activeSectionId = activeSection.id;
  const activeNoteId = activeNote.id;
  const noteKey = `${activeSectionId}/${activeNoteId}`;
  const [retryState, setRetryState] = useState({ noteKey, count: 0 });
  const retryCount = retryState.noteKey === noteKey ? retryState.count : 0;
  const activeTopics = useNoteTopics(activeNote, retryCount);
  const NoteComponent = useMemo(
    () => (retryCount === 0 ? activeNote.Component : activeNote.createComponent()),
    [activeNote, retryCount],
  );

  const currentNoteIndex = allNotes.findIndex(noteInfo => (
    noteInfo.sectionId === activeSectionId && noteInfo.note.id === activeNoteId
  ));
  const prevNoteInfo = currentNoteIndex > 0 ? allNotes[currentNoteIndex - 1] : null;
  const nextNoteInfo = currentNoteIndex < allNotes.length - 1 ? allNotes[currentNoteIndex + 1] : null;
  const selectedTopicId = getHashTarget(location.hash) ?? undefined;
  const readingTopicId = useReadingTopic(activeTopics, contentRootRef, selectedTopicId);

  useEffect(() => {
    document.title = `${activeNote.title} · ${activeSection.title} | DevNote`;
  }, [activeNote.title, activeSection.title]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      saveContinueLearningItem({
        sectionId: activeSectionId,
        noteId: activeNoteId,
        topicId: readingTopicId,
        topicTitle: activeTopics.find(topic => topic.id === readingTopicId)?.title,
      });
    }, READING_SAVE_DELAY);

    return () => window.clearTimeout(timeoutId);
  }, [activeNoteId, activeSectionId, activeTopics, readingTopicId]);

  useEffect(() => {
    const preloadNextNote = nextNoteInfo?.note.preload;
    if (!preloadNextNote) return;

    const preload = () => {
      void preloadNextNote().catch(() => {
        // Preloading is best-effort; actual navigation handles errors explicitly.
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(preload, { timeout: 2000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(preload, 1500);
    return () => window.clearTimeout(timeoutId);
  }, [nextNoteInfo?.note.preload]);

  const handleSelectTopic = (topicId: string) => {
    navigate({ hash: getTopicHash(topicId) });
  };

  const handleRetryNote = useCallback(() => {
    setRetryState((prev) => ({
      noteKey,
      count: prev.noteKey === noteKey ? prev.count + 1 : 1,
    }));
  }, [noteKey]);

  return (
    <Layout activeSectionId={activeSectionId} activeNoteId={activeNoteId}>
      <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col lg:flex-row shadow-xs bg-white dark:bg-surface-canvas">
        
        {/* Desktop Left Sidebar Navigation */}
        <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 dark:border-dark-slate-800 bg-white/50 dark:bg-dark-slate-950/50 min-h-[calc(100vh-4rem)]">
          <div className="sticky top-16 pt-8 px-6 pb-12 max-h-[calc(100vh-4rem)] overflow-y-auto custom-scrollbar">
            <div className="flex items-center gap-2 mb-6 px-1 text-slate-800 dark:text-dark-slate-200 font-semibold text-sm uppercase tracking-wider">
              <BookOpen size={16} className="text-indigo-500" />
              <span>학습 노트</span>
            </div>
            <SidebarNav activeSectionId={activeSectionId} activeNoteId={activeNoteId} />
          </div>
        </aside>

        {/* Main note content */}
        <main ref={contentRootRef} className="flex-1 px-4 py-8 md:px-8 lg:px-12 lg:py-12 min-h-[calc(100vh-4rem)] overflow-hidden">
          <div
            key={noteKey}
            className="animate-note-enter max-w-3xl mx-auto"
          >
              <div className="mb-10 block">
                <div className="flex min-w-0 items-center justify-between gap-2 mb-4">
                  <span
                    title={activeSection.title}
                    className="inline-block min-w-0 truncate py-1.5 px-3 rounded-md bg-slate-100 dark:bg-dark-slate-800/80 text-slate-600 dark:text-dark-slate-300 text-xs font-semibold uppercase tracking-widest border border-slate-200 dark:border-dark-slate-700/50 shadow-xs"
                  >
                    {activeSection.title}
                  </span>
                  <TopNoteNavigation prevNoteInfo={prevNoteInfo} nextNoteInfo={nextNoteInfo} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-dark-slate-200 tracking-tight leading-tight">
                  {activeNote.title}
                </h1>
              </div>

              <details open className="mb-8 rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 shadow-xs dark:border-dark-slate-800/90 dark:bg-dark-slate-900/50 xl:hidden">
                <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-700 dark:text-dark-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <ListTree size={15} className="text-indigo-500 shrink-0" />
                    <span>이 노트의 목차</span>
                    <span className="text-xs font-normal text-slate-400 dark:text-dark-slate-500">· {activeTopics.length}개 토픽</span>
                  </div>
                </summary>
                <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-dark-slate-800/80">
                  <TopicNav
                    topics={activeTopics}
                    onSelectTopic={handleSelectTopic}
                    activeTopicId={readingTopicId}
                    compact
                  />
                </div>
              </details>

              <div className="note-content">
                <ErrorBoundary
                  resetKey={noteKey}
                  title="노트를 불러오지 못했습니다."
                  onRetry={handleRetryNote}
                >
                  <Suspense fallback={<NoteLoader />}>
                    <NoteComponent components={mdxComponents} />
                    <ScrollToTopic hash={location.hash} navigationKey={location.key} />
                  </Suspense>
                </ErrorBoundary>
              </div>
              
              {/* Note navigation */}
              <div className="mt-16 grid grid-cols-2 gap-3 border-t border-slate-200 pt-8 dark:border-dark-slate-800 sm:gap-4">
                {prevNoteInfo ? (
                  <NavigationButton 
                    direction="prev"
                    info={prevNoteInfo}
                  />
                ) : null}
                
                {nextNoteInfo ? (
                  <NavigationButton 
                    direction="next"
                    info={nextNoteInfo}
                  />
                ) : null}
              </div>
          </div>
        </main>

        <aside className="hidden xl:block w-64 shrink-0 border-l border-slate-200 bg-white/50 dark:border-dark-slate-800 dark:bg-dark-slate-950/50">
          <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto px-5 py-8 custom-scrollbar">
            <div className="flex items-center gap-1.5 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-dark-slate-500">
              <ListTree size={14} className="text-indigo-500/80 dark:text-dark-indigo-400/80 shrink-0" />
              <span>목차</span>
              <span className="ml-auto text-[10px] font-medium text-slate-400 dark:text-dark-slate-500">
                {activeTopics.length}개
              </span>
            </div>
            <TopicNav
              topics={activeTopics}
              onSelectTopic={handleSelectTopic}
              activeTopicId={readingTopicId}
            />
          </div>
        </aside>
      </div>
    </Layout>
  );
}

export default function NotePage() {
  const { sectionId: paramSectionId, noteId: paramNoteId } = useParams();
  const resolvedNote = resolveNote(navData, paramSectionId, paramNoteId);

  if (!resolvedNote) {
    return <Navigate to="/" replace />;
  }

  if (!resolvedNote.isExact) {
    return (
      <Navigate
        to={getNotePath(resolvedNote.section.id, resolvedNote.note.id)}
        replace
      />
    );
  }

  return (
    <NotePageContent
      activeSection={resolvedNote.section}
      activeNote={resolvedNote.note}
    />
  );
}
