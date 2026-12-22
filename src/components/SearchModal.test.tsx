import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SearchModal from './SearchModal';
import type { SearchResult } from '../content';

const searchResults: SearchResult[] = [{
  sectionId: 'section-a',
  sectionTitle: 'Section A',
  noteId: 'note-1',
  noteNavigationLabel: 'Part 1 · 기초',
  noteTitle: 'Note 1',
  kind: 'topic',
  matchKind: 'topic-title',
  snippet: 'Example topic',
  topic: {
    id: 'topic-a',
    title: 'Topic A',
    description: 'Example topic',
    content: 'Example topic content',
  },
}];

const multipleSearchResults: SearchResult[] = [
  ...searchResults,
  {
    sectionId: 'section-a',
    sectionTitle: 'Section A',
    noteId: 'note-2',
    noteTitle: 'Note 2',
    kind: 'topic',
    matchKind: 'topic-title',
    snippet: 'Another example topic',
    topic: {
      id: 'topic-b',
      title: 'Topic B',
      description: 'Another example topic',
      content: 'Another example topic content',
    },
  },
];

describe('SearchModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('focuses the visible query immediately, closes with Escape, and restores focus', () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const props = {
      onClose,
      searchQuery: '',
      setSearchQuery: vi.fn(),
      searchResults,
      searchStatus: 'ready' as const,
      onRetry: vi.fn(),
      onSelectResult: vi.fn(),
    };
    const { getByLabelText, getByRole, rerender } = render(
      <SearchModal {...props} isOpen />,
    );
    const overlay = getByRole('dialog', { name: '노트 검색' }).parentElement;

    expect(getByLabelText('Search query')).toHaveFocus();
    expect(overlay).toHaveClass('visible');
    expect(overlay).not.toHaveClass('transition-[visibility]');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();

    rerender(<SearchModal {...props} isOpen={false} />);
    expect(trigger).toHaveFocus();
    expect(overlay).toHaveClass(
      'invisible',
      'pointer-events-none',
      'transition-[visibility]',
      'delay-200',
    );
    trigger.remove();
  });

  it('uses indigo accents for search results', () => {
    render(
      <SearchModal
        isOpen
        onClose={vi.fn()}
        searchQuery="topic"
        setSearchQuery={vi.fn()}
        searchResults={searchResults}
        searchStatus="ready"
        onRetry={vi.fn()}
        onSelectResult={vi.fn()}
      />,
    );

    const result = screen.getByRole('button', { name: /section a.*note 1.*topic a/i });
    expect(result).toHaveClass('hover:bg-indigo-50', 'focus:bg-indigo-50');
    expect(result).toHaveClass('transition-[color]');
    expect(result).not.toHaveClass('transition-colors');
    expect(result).not.toHaveClass('hover:bg-emerald-50', 'focus:bg-emerald-50');

    for (const label of ['Clear search', '검색 닫기']) {
      const button = screen.getByRole('button', { name: label });
      expect(button).toHaveClass('transition-[color]');
      expect(button).not.toHaveClass('transition-colors');
    }
  });

  it('shows the note label and highlights matches in the title and snippet', () => {
    render(
      <SearchModal
        isOpen
        onClose={vi.fn()}
        searchQuery="topic"
        setSearchQuery={vi.fn()}
        searchResults={searchResults}
        searchStatus="ready"
        onRetry={vi.fn()}
        onSelectResult={vi.fn()}
      />,
    );

    expect(screen.getByText('Part 1 · 기초')).toBeInTheDocument();
    const highlightedTerms = screen.getAllByText(/topic/i, { selector: 'mark' });
    expect(highlightedTerms).toHaveLength(3);
    expect(highlightedTerms.filter(term => term.closest('p'))).toHaveLength(2);
  });

  it('keeps a content match visible in the compact mobile description', () => {
    const longResult: SearchResult = {
      sectionId: 'section-a',
      sectionTitle: 'Section A',
      noteId: 'note-1',
      noteNavigationLabel: 'Part 1 · 기초',
      noteTitle: 'Note 1',
      kind: 'topic',
      matchKind: 'content',
      snippet: '이 설명은 모바일 카드에서 앞부분이 잘릴 만큼 충분히 길고, 검색어 앞뒤의 맥락도 함께 보여 주어야 합니다. joinedload는 관계 데이터를 미리 읽을 때 사용합니다. 이후 설명도 계속됩니다.',
      topic: {
        id: 'topic-a',
        title: 'Topic A',
        description: '',
        content: '',
      },
    };

    render(
      <SearchModal
        isOpen
        onClose={vi.fn()}
        searchQuery="joinedload"
        setSearchQuery={vi.fn()}
        searchResults={[longResult]}
        searchStatus="ready"
        onRetry={vi.fn()}
        onSelectResult={vi.fn()}
      />,
    );

    const mobileDescription = document.querySelector('p.sm\\:hidden');
    expect(mobileDescription).toHaveTextContent('joinedload');
    expect(mobileDescription?.textContent?.length).toBeLessThanOrEqual(74);
    expect(mobileDescription?.querySelector('mark')).toHaveTextContent('joinedload');
  });

  it('selects the highlighted result with Arrow keys and Enter', async () => {
    const onSelectResult = vi.fn();
    const { getByLabelText, getByRole } = render(
      <SearchModal
        isOpen
        onClose={vi.fn()}
        searchQuery="query"
        setSearchQuery={vi.fn()}
        searchResults={multipleSearchResults}
        searchStatus="ready"
        onRetry={vi.fn()}
        onSelectResult={onSelectResult}
      />,
    );

    const input = getByLabelText('Search query');
    await waitFor(() => expect(getByRole('button', { name: /note 1.*topic a/i })).toHaveAttribute(
      'aria-current',
      'true',
    ));

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelectResult).toHaveBeenCalledWith(multipleSearchResults[1]);
  });

  it('ignores Enter while IME composition is active', async () => {
    const onSelectResult = vi.fn();
    const { getByLabelText } = render(
      <SearchModal
        isOpen
        onClose={vi.fn()}
        searchQuery="비동기"
        setSearchQuery={vi.fn()}
        searchResults={multipleSearchResults}
        searchStatus="ready"
        onRetry={vi.fn()}
        onSelectResult={onSelectResult}
      />,
    );

    const input = getByLabelText('Search query');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });

    expect(onSelectResult).not.toHaveBeenCalled();
  });

  it('shows loading and retry states without reporting an empty result', () => {
    const onRetry = vi.fn();
    const commonProps = {
      isOpen: true,
      onClose: vi.fn(),
      searchQuery: 'topic',
      setSearchQuery: vi.fn(),
      searchResults: [],
      onRetry,
      onSelectResult: vi.fn(),
    };
    const { rerender } = render(
      <SearchModal {...commonProps} searchStatus="loading" />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('검색을 준비하고 있습니다.');
    expect(screen.queryByText('검색 결과가 없습니다.')).not.toBeInTheDocument();

    rerender(<SearchModal {...commonProps} searchStatus="error" />);
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
