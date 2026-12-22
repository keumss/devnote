import { useState } from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';

function ExplodingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('chunk load failed');
  }
  return <p>정상 콘텐츠</p>;
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders a recovery UI on error and retries cleanly', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRetry = vi.fn();

    function RetryHarness() {
      const [shouldThrow, setShouldThrow] = useState(true);
      return (
        <ErrorBoundary
          title="노트를 불러오지 못했습니다."
          onRetry={() => {
            onRetry();
            setShouldThrow(false);
          }}
        >
          <ExplodingChild shouldThrow={shouldThrow} />
        </ErrorBoundary>
      );
    }

    const { getByRole, getByText } = render(<RetryHarness />);

    expect(getByRole('alert')).toHaveTextContent('노트를 불러오지 못했습니다.');
    fireEvent.click(getByRole('button', { name: '다시 시도' }));

    expect(onRetry).toHaveBeenCalledOnce();
    expect(getByText('정상 콘텐츠')).toBeInTheDocument();
  });

  it('resets error state when resetKey changes', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { getByRole, getByText, rerender } = render(
      <ErrorBoundary resetKey="note-1">
        <ExplodingChild shouldThrow />
      </ErrorBoundary>,
    );

    expect(getByRole('alert')).toBeInTheDocument();

    rerender(
      <ErrorBoundary resetKey="note-2">
        <ExplodingChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(getByText('정상 콘텐츠')).toBeInTheDocument();
  });
});
