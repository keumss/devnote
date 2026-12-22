declare module 'virtual:search-index' {
  type CompactTopicEntry = [
    id: string,
    title: string,
    description: string,
    restContent: string,
  ];
  type CompactNoteEntry = [
    sectionId: string,
    noteId: string,
    topics: CompactTopicEntry[],
  ];

  const compactSearchIndex: CompactNoteEntry[];
  export default compactSearchIndex;
}
