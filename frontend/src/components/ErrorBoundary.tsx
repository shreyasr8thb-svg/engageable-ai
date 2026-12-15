import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected display issue' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-lavender-50 p-6">
          <div className="max-w-md bg-white rounded-3xl shadow-md border border-lavender-200 p-8 text-center">
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Something paused unexpectedly</h1>
            <p className="text-sm text-slate-600 mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-xl bg-lavender-600 text-white font-semibold hover:bg-lavender-700"
            >
              Return Safely
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
