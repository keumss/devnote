import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { NoteTopic } from '../content';

const ACTIVE_TOPIC_OFFSET = 120;

function getInitialTopicId(topics: NoteTopic[], selectedTopicId?: string) {
  const hasSelectedTopic = selectedTopicId && topics.some(topic => topic.id === selectedTopicId);
  return hasSelectedTopic ? selectedTopicId : topics[0]?.id;
}

export function useReadingTopic(
  topics: NoteTopic[],
  contentRootRef: RefObject<HTMLElement | null>,
  selectedTopicId?: string,
) {
  const [readingTopicId, setReadingTopicId] = useState<string | undefined>(() => (
    getInitialTopicId(topics, selectedTopicId)
  ));
  const readingTopicIdRef = useRef(readingTopicId);

  const updateReadingTopicId = useCallback((nextTopicId: string | undefined) => {
    if (readingTopicIdRef.current === nextTopicId) return;

    readingTopicIdRef.current = nextTopicId;
    setReadingTopicId(nextTopicId);
  }, []);

  useEffect(() => {
    updateReadingTopicId(getInitialTopicId(topics, selectedTopicId));
  }, [selectedTopicId, topics, updateReadingTopicId]);

  useEffect(() => {
    let availableTopics: HTMLElement[] = [];

    const refreshTopicElements = () => {
      const contentRoot = contentRootRef.current;
      if (!contentRoot) {
        availableTopics = [];
        return;
      }

      const elementsById = new Map(
        Array.from(contentRoot.querySelectorAll<HTMLElement>('h2[id]'))
          .map(element => [element.id, element]),
      );
      availableTopics = topics
        .map(topic => elementsById.get(topic.id))
        .filter((element): element is HTMLElement => element !== undefined);
    };

    const updateReadingTopic = () => {
      if (availableTopics.length === 0) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const isAtPageBottom = scrollHeight > window.innerHeight
        && window.scrollY > 0
        && window.scrollY + window.innerHeight >= scrollHeight - 2;
      if (isAtPageBottom) {
        updateReadingTopicId(availableTopics[availableTopics.length - 1].id);
        return;
      }

      const readingTopic = availableTopics.reduce<HTMLElement | null>((currentTopic, topic) => (
        topic.getBoundingClientRect().top <= ACTIVE_TOPIC_OFFSET ? topic : currentTopic
      ), null) ?? availableTopics[0];
      updateReadingTopicId(readingTopic.id);
    };

    let animationFrameId: number | null = null;
    const scheduleReadingTopicUpdate = () => {
      if (animationFrameId !== null) return;

      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = null;
        updateReadingTopic();
      });
    };

    refreshTopicElements();
    scheduleReadingTopicUpdate();

    const contentRoot = contentRootRef.current;
    const mutationObserver = typeof MutationObserver === 'undefined' || !contentRoot
      ? null
      : new MutationObserver(() => {
        refreshTopicElements();
        updateReadingTopic();
      });
    if (contentRoot) {
      mutationObserver?.observe(contentRoot, { childList: true, subtree: true });
    }
    window.addEventListener('scroll', scheduleReadingTopicUpdate, { passive: true });

    return () => {
      mutationObserver?.disconnect();
      window.removeEventListener('scroll', scheduleReadingTopicUpdate);
      if (animationFrameId !== null) window.cancelAnimationFrame(animationFrameId);
    };
  }, [contentRootRef, topics, updateReadingTopicId]);

  return readingTopicId;
}
