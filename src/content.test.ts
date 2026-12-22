import { describe, expect, it, vi } from 'vitest';
import {
  createLazyNoteContent,
  extractRootSectionOrder,
  formatTopicTitle,
  getNoteLocation,
  getNoteTopics,
  navData,
  navGroupData,
  type NoteFrontmatter,
  type StructuredData,
} from './content';

const legacyFrontmatters = import.meta.glob<NoteFrontmatter>(
  '/content/**/*.{md,mdx}',
  {
    eager: true,
    import: 'frontmatter',
    query: { collection: 'docs', purpose: 'frontmatter-regression-test' },
  },
);

const legacyStructuredData = import.meta.glob<StructuredData>(
  '/content/**/*.{md,mdx}',
  {
    eager: true,
    import: 'structuredData',
    query: { collection: 'docs', purpose: 'navigation-regression-test' },
  },
);

describe('content navigation data consistency', () => {
  const allNotes = navData.flatMap(section => (
    section.notes.map(note => ({ section, note }))
  ));

  it('derives navData section order strictly from navGroupData (groups pages)', () => {
    // Collect section IDs in order from navGroupData
    const groupSectionIds = navGroupData.flatMap((group) => group.sections.map((section) => section.id));

    // Collect section IDs in order from navData
    const navDataSectionIds = navData.map((section) => section.id);

    // Verify both order arrays match 1:1 perfectly
    expect(navDataSectionIds).toEqual(groupSectionIds);
  });

  it('rejects duplicate sections defined across or within groups', () => {
    expect(() => extractRootSectionOrder({
      groups: [
        { id: 'group-a', title: 'Group A', pages: ['section-a', 'section-b'] },
        { id: 'group-b', title: 'Group B', pages: ['section-b', 'section-c'] },
      ],
    })).toThrow('content/meta.json section order must not contain duplicate sections.');
  });

  it('extracts only depth-2 headings as note topics', () => {
    expect(getNoteTopics('/content/sample/sample-part1.mdx', [
      { depth: 2, url: '#first-topic', title: 'First Topic' },
      { depth: 3, url: '#sub-heading', title: 'Sub Heading' },
      { depth: 2, url: '#second-topic', title: 'Second Topic' },
    ])).toEqual([
      { id: 'first-topic', title: 'First Topic' },
      { id: 'second-topic', title: 'Second Topic' },
    ]);
  });

  it('clears cached promises after a chunk load failure so retries can succeed', async () => {
    const loader = vi.fn()
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce({
        default: () => null,
        toc: [{ depth: 2, url: '#recovered-topic', title: 'Recovered Topic' }],
      });
    const noteContent = createLazyNoteContent('/content/sample/sample-part1.mdx', loader);

    await expect(noteContent.loadTopics()).rejects.toThrow('network error');
    await expect(noteContent.loadTopics()).resolves.toEqual([
      { id: 'recovered-topic', title: 'Recovered Topic' },
    ]);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(noteContent.createComponent).toBeTypeOf('function');
  });

  it('provides lazy topics and a preload function for every note', async () => {
    await Promise.all(allNotes.map(async ({ note }) => {
      const topics = await note.loadTopics();
      expect(topics.length).toBeGreaterThan(0);
      expect(topics.every(topic => topic.id && topic.title)).toBe(true);
      expect(note.loadTopics()).toBe(note.loadTopics());
      expect(note.preload).toBeTypeOf('function');
    }));
  }, 60_000);

  it('keeps every frontmatter title and topic consistent with the previous exports', async () => {
    await Promise.all(Object.entries(legacyStructuredData).map(async ([filePath, structuredData]) => {
      const { sectionId, noteId } = getNoteLocation(filePath);
      const note = navData
        .find(section => section.id === sectionId)
        ?.notes.find(item => item.id === noteId);
      const expectedTopics = structuredData.headings
        .map(heading => ({
          id: heading.id,
          title: formatTopicTitle(heading.content),
        }))
        .filter(topic => topic.id && topic.title);

      expect(note?.title, filePath).toBe(legacyFrontmatters[filePath]?.title.trim());
      expect(await note?.loadTopics(), filePath).toEqual(expectedTopics);
    }));
  }, 60_000);
});
