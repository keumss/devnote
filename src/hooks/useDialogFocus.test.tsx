import { cleanup, fireEvent, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDialogFocus } from './useDialogFocus';

function DialogProbe({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const initialFocusRef = useRef<HTMLButtonElement>(null);

  useDialogFocus({ isOpen, onClose, dialogRef, initialFocusRef });

  if (!isOpen) return null;
  return (
    <div ref={dialogRef} role="dialog" aria-label="테스트 다이얼로그">
      <button ref={initialFocusRef} type="button">첫 번째</button>
      <button type="button">마지막</button>
    </div>
  );
}

describe('useDialogFocus', () => {
  afterEach(() => {
    cleanup();
  });

  it('focuses the initial control immediately, closes with Escape, and restores focus', () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const onClose = vi.fn();
    const { getByRole, rerender } = render(<DialogProbe isOpen onClose={onClose} />);

    expect(getByRole('button', { name: '첫 번째' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();

    rerender(<DialogProbe isOpen={false} onClose={onClose} />);
    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it('keeps Tab navigation inside the dialog', () => {
    const { getByRole } = render(<DialogProbe isOpen onClose={vi.fn()} />);
    const first = getByRole('button', { name: '첫 번째' });
    const last = getByRole('button', { name: '마지막' });

    expect(first).toHaveFocus();
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('skips inert or aria-hidden descendants and pulls external focus back into the dialog', () => {
    function InertDialogProbe() {
      const dialogRef = useRef<HTMLDivElement>(null);
      const initialFocusRef = useRef<HTMLButtonElement>(null);

      useDialogFocus({ isOpen: true, onClose: vi.fn(), dialogRef, initialFocusRef });

      return (
        <div>
          <button type="button">바깥 버튼</button>
          <div ref={dialogRef} role="dialog" aria-label="테스트 다이얼로그">
            <button ref={initialFocusRef} type="button">닫기</button>
            <button type="button">보이는 섹션</button>
            <div inert aria-hidden="true">
              <a href="#hidden-note">접힌 노트</a>
            </div>
          </div>
        </div>
      );
    }

    const { getByRole } = render(<InertDialogProbe />);
    const outside = getByRole('button', { name: '바깥 버튼' });
    const closeButton = getByRole('button', { name: '닫기' });
    const visibleSection = getByRole('button', { name: '보이는 섹션' });

    expect(closeButton).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(visibleSection).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();

    outside.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();
  });
});
