import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  title?: string;
  description?: string;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Failed to render route or note chunk', error, errorInfo);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleRetry = () => {
    this.props.onRetry?.();
    this.setState({ hasError: false });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.title ?? '화면을 불러오지 못했습니다.';
    const description = this.props.description
      ?? '네트워크 상태가 불안정하거나 새 버전이 배포되었을 수 있습니다. 다시 시도하거나 페이지를 새로고침해 주세요.';

    return (
      <div
        role="alert"
        className="my-8 rounded-xl border border-slate-200 bg-slate-50/80 p-6 text-center dark:border-dark-slate-800 dark:bg-dark-slate-900/50"
      >
        <p className="text-base font-bold text-slate-900 dark:text-dark-slate-100">
          {title}
        </p>
        <p className="mt-2 text-sm text-slate-600 dark:text-dark-slate-400">
          {description}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:bg-dark-indigo-500 dark:hover:bg-dark-indigo-600"
          >
            다시 시도
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:border-dark-slate-700 dark:bg-dark-slate-800 dark:text-dark-slate-200 dark:hover:bg-dark-slate-700"
          >
            새로고침
          </button>
        </div>
      </div>
    );
  }
}
