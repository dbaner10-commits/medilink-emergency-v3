import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MediLink ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    try {
      localStorage.removeItem('medilink-v3-state');
      localStorage.removeItem('medilink-v3-auth');
      localStorage.removeItem('medilink-v3-theme');
    } catch {
      // Ignore storage errors
    }
    window.location.href = import.meta.env.BASE_URL || '/';
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      >
        <div
          className="ml-card rounded-3xl p-8 max-w-md w-full text-center space-y-4"
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: 'var(--urgent-bg)', color: 'var(--urgent)' }}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold">Something went wrong</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {this.state.message}. Resetting local demo data usually resolves stale browser storage instantly.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="h-11 px-5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            style={{ background: 'var(--brand)', color: 'var(--brand-fg)' }}
          >
            <RotateCcw className="w-4 h-4" /> Reset Demo Data &amp; Reload
          </button>
        </div>
      </div>
    );
  }
}
