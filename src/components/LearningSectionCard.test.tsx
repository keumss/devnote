import { cleanup, render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { navData } from '../content';
import { getNotePath } from '../navigation';
import LearningSectionCard from './LearningSectionCard';

describe('LearningSectionCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders section title, note count, focus ring, and links to section first note route', () => {
    const section = navData[0];
    const { getByRole } = render(
      <MemoryRouter>
        <LearningSectionCard section={section} index={0} />
      </MemoryRouter>,
    );
    const card = getByRole('article');
    const firstNote = section.notes[0];

    const sectionLink = within(card).getByRole('link', {
      name: (name) => name.includes(section.title) && name.includes(`${section.notes.length}개`),
    });
    expect(sectionLink).toHaveAttribute(
      'href',
      getNotePath(section.id, firstNote.id),
    );
    expect(sectionLink).toHaveClass('focus-visible:ring-2');
  });

  it('renders a non-wrapping isCurrentSection badge when isCurrentSection is true', () => {
    const section = navData[0];
    const { getByRole, getByText } = render(
      <MemoryRouter>
        <LearningSectionCard section={section} index={0} isCurrentSection />
      </MemoryRouter>,
    );
    const badge = getByText('학습 중');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('shrink-0', 'whitespace-nowrap');
    expect(
      getByRole('link', {
        name: (name) => name.includes(section.title) && name.includes('학습 중'),
      }),
    ).toBeInTheDocument();
  });

  it('links directly to continueTarget note and topic hash when provided', () => {
    const section = navData.find(candidate => candidate.notes.length > 1) ?? navData[0];
    const targetNote = section.notes[1] ?? section.notes[0];
    const { getByRole, getByText } = render(
      <MemoryRouter>
        <LearningSectionCard
          section={section}
          index={0}
          continueTarget={{
            note: targetNote,
            topicId: 'sample-topic',
            topicTitle: '샘플 토픽',
          }}
        />
      </MemoryRouter>,
    );

    const sectionLink = getByRole('link', {
      name: (name) => name.includes(section.title) && name.includes('학습 중'),
    });
    expect(sectionLink).toHaveAttribute(
      'href',
      `${getNotePath(section.id, targetNote.id)}#${encodeURIComponent('sample-topic')}`,
    );
    expect(getByText(`이어서: ${targetNote.navigationLabel ?? targetNote.displayTitle}`)).toBeInTheDocument();
  });

  it('changes card surfaces immediately while keeping text transitions', () => {
    const section = navData[0];
    const { container } = render(
      <MemoryRouter>
        <LearningSectionCard section={section} index={0} isCurrentSection />
      </MemoryRouter>,
    );
    const card = within(container).getByRole('article');
    const sectionLink = within(card).getByRole('link', {
      name: (name) => name.includes(section.title),
    });
    const sectionNumber = within(sectionLink).getByText('01');
    const sectionTitle = within(sectionLink).getByRole('heading', {
      name: section.title,
    });

    expect(sectionLink).toHaveClass('transition-[color]', 'ring-1');
    expect(sectionLink).not.toHaveClass('transition-all');
    expect(sectionLink).not.toHaveClass('transition-colors');
    expect(sectionNumber).toHaveClass('transition-[color]');
    expect(sectionNumber).not.toHaveClass('transition-colors');
    expect(sectionTitle).toHaveClass('transition-[color]');
    expect(sectionTitle).not.toHaveClass('transition-colors');
  });
});
