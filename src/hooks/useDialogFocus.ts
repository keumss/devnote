import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'input:not([disabled])',
  'a[href]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

interface UseDialogFocusOptions<TDialog extends HTMLElement, TInitialFocus extends HTMLElement> {
  isOpen: boolean;
  onClose: () => void;
  dialogRef: RefObject<TDialog | null>;
  initialFocusRef: RefObject<TInitialFocus | null>;
}

export function useDialogFocus<
  TDialog extends HTMLElement,
  TInitialFocus extends HTMLElement,
>({
  isOpen,
  onClose,
  dialogRef,
  initialFocusRef,
}: UseDialogFocusOptions<TDialog, TInitialFocus>) {
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    initialFocusRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusableElements = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => !element.closest('[inert], [aria-hidden="true"]'));
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      const isFocusInsideDialog = activeElement instanceof HTMLElement
        && dialogRef.current.contains(activeElement);

      if (!firstElement || !lastElement) {
        event.preventDefault();
      } else if (!isFocusInsideDialog) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
      } else if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [dialogRef, initialFocusRef, isOpen, onClose]);
}
