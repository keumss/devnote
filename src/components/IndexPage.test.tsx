import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { navData, navGroupData } from '../content';
import { getNotePath } from '../navigation';
import { getContinueLearningItem, saveContinueLearningItem } from '../hooks/useContinueLearning';
import IndexPage from './IndexPage';

describe('IndexPage', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  beforeEach(() => {
    window.history.replaceState(null, '', '/#/');
    window.scrollTo = vi.fn();
    window.localStorage.clear();
  });

  it('shows content totals, per-group summaries, and every section', () => {
    const { getByRole } = render(
      <HashRouter>
        <IndexPage />
      </HashRouter>,
    );

    expect(document.title).toBe('DevNote · 개발 학습 노트');
    const indexPage = within(getByRole('main'));
    const totalNotes = navData.reduce((count, section) => count + section.notes.length, 0);
    expect(indexPage.getByText('학습 그룹', { selector: 'dt' }).parentElement).toHaveTextContent(`${navGroupData.length}개`);
    expect(indexPage.getByText('학습 섹션', { selector: 'dt' }).parentElement).toHaveTextContent(`${navData.length}개`);
    expect(indexPage.getByText('학습 노트', { selector: 'dt' }).parentElement).toHaveTextContent(`${totalNotes}개`);

    for (const group of navGroupData) {
      const groupHeading = indexPage.getByRole('heading', { name: group.title });
      const groupSection = groupHeading.closest('section');
      const groupNoteCount = group.sections.reduce((count, section) => count + section.notes.length, 0);

      expect(groupSection).not.toBeNull();
      expect(groupSection).toHaveTextContent(`${group.sections.length}개 섹션 · ${groupNoteCount}개 노트`);
    }

    for (const section of navData) {
      const sectionHeading = indexPage.getByRole('heading', { name: section.title });
      const sectionCard = sectionHeading.closest('article');

      expect(sectionCard).not.toBeNull();
      expect(within(sectionCard!).getByRole('heading', { name: section.title })).toBeInTheDocument();
    }
  });

  it('links every section card to its first note route', () => {
    const { getByRole } = render(
      <HashRouter>
        <IndexPage />
      </HashRouter>,
    );

    const indexPage = within(getByRole('main'));
    for (const section of navData) {
      const sectionHeading = indexPage.getByRole('heading', { name: section.title });
      const sectionCard = sectionHeading.closest('article');

      expect(sectionCard).not.toBeNull();
      const firstNote = section.notes[0];
      const sectionLink = within(sectionCard!).getByRole('link', {
        name: (name) => name.includes(section.title),
      });
      expect(sectionLink).toHaveAttribute(
        'href',
        `#${getNotePath(section.id, firstNote.id)}`,
      );
    }
  });

  it('filters visible groups using the group filter chips', () => {
    if (navGroupData.length < 2) return;

    const { getByRole } = render(
      <HashRouter>
        <IndexPage />
      </HashRouter>,
    );

    const indexPage = within(getByRole('main'));
    const filterGroup = indexPage.getByRole('group', { name: '학습 그룹 필터' });
    const allChip = within(filterGroup).getByRole('button', { name: /전체/ });
    const targetGroup = navGroupData[1];
    const otherGroup = navGroupData[0];
    const targetChip = within(filterGroup).getByRole('button', {
      name: (name) => name.includes(targetGroup.title),
    });

    expect(allChip).toHaveAttribute('aria-pressed', 'true');
    expect(targetChip).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(targetChip);
    expect(targetChip).toHaveAttribute('aria-pressed', 'true');
    expect(allChip).toHaveAttribute('aria-pressed', 'false');
    expect(indexPage.getByRole('heading', { name: targetGroup.title })).toBeInTheDocument();
    expect(indexPage.queryByRole('heading', { name: otherGroup.title })).not.toBeInTheDocument();

    for (const section of targetGroup.sections) {
      expect(indexPage.getByRole('heading', { name: section.title })).toBeInTheDocument();
    }

    fireEvent.click(allChip);
    expect(allChip).toHaveAttribute('aria-pressed', 'true');
    expect(indexPage.getByRole('heading', { name: otherGroup.title })).toBeInTheDocument();
  });

  it('shows a link to the GitHub project', () => {
    const { getByRole } = render(
      <HashRouter>
        <IndexPage />
      </HashRouter>,
    );

    expect(getByRole('link', { name: 'GitHub 프로젝트' })).toHaveAttribute(
      'href',
      'https://github.com/keumss/devnote',
    );
  });

  it('links the continue banner and active section card to the last opened topic and lets users clear it', async () => {
    const section = navData.find(candidate => candidate.notes.length > 1) ?? navData[0];
    const note = section.notes[1] ?? section.notes[0];
    const topic = (await note.loadTopics())[0];
    if (!topic) throw new Error('Index page tests require a topic.');
    saveContinueLearningItem({
      sectionId: section.id,
      noteId: note.id,
      topicId: topic.id,
      topicTitle: topic.title,
    });

    const { getByRole, queryByRole } = render(
      <HashRouter>
        <IndexPage />
      </HashRouter>,
    );

    const expectedContinueHref = `#${getNotePath(section.id, note.id)}#${encodeURIComponent(topic.id)}`;

    expect(getByRole('heading', { name: '이어서 학습하기' })).toBeInTheDocument();
    const continueLink = getByRole('link', { name: '이어서 읽기' });
    expect(continueLink).toHaveAttribute('href', expectedContinueHref);
    expect(continueLink).toHaveClass('transition-[color]', 'dark:hover:bg-dark-indigo-400');
    expect(continueLink).not.toHaveClass('transition-colors');
    expect(getByRole('main')).toHaveTextContent(topic.title);

    const indexPage = within(getByRole('main'));
    const activeSectionCard = indexPage.getByRole('heading', { name: section.title }).closest('article');
    expect(activeSectionCard).not.toBeNull();
    const activeSectionLink = within(activeSectionCard!).getByRole('link', {
      name: (name) => name.includes(section.title) && name.includes('학습 중'),
    });
    expect(activeSectionLink).toHaveAttribute('href', expectedContinueHref);

    fireEvent.click(getByRole('button', { name: '이어서 학습하기 기록 지우기' }));
    expect(queryByRole('heading', { name: '이어서 학습하기' })).not.toBeInTheDocument();
    expect(getContinueLearningItem()).toBeNull();
    expect(
      within(activeSectionCard!).getByRole('link', {
        name: (name) => name.includes(section.title),
      }),
    ).toHaveAttribute('href', `#${getNotePath(section.id, section.notes[0].id)}`);
  });
});
