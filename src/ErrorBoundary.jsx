import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ info });
    console.error('AutomataShield Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center p-6">
          <div className="max-w-2xl w-full bg-[#171717] border border-[#FF3B3B]/40 rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FF3B3B]/10 border border-[#FF3B3B]/30 flex items-center justify-center text-[#FF3B3B] text-xl">
                ⚠
              </div>
              <div>
                <h1 className="text-lg font-bold text-[#FF3B3B]">Application Error</h1>
                <p className="text-xs text-[#A3A3A3]">AutomataShield encountered a runtime error</p>
              </div>
            </div>

            <div className="bg-[#0B0B0B] rounded-xl border border-slate-800 p-4 font-mono text-xs text-[#FF3B3B] mb-4 overflow-auto max-h-48">
              <strong className="text-[#FF3B3B]">Error:</strong>{' '}
              {this.state.error?.message || String(this.state.error)}
              {this.state.info?.componentStack && (
                <pre className="mt-2 text-[#A3A3A3] whitespace-pre-wrap text-[10px]">
                  {this.state.info.componentStack}
                </pre>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-[#39FF14] hover:bg-[#00FF9C] text-[#0B0B0B] text-sm font-semibold transition-colors"
              >
                Reload Page
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors border border-slate-700"
              >
                Clear Storage & Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

