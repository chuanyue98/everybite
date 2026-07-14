import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center bg-brand-bg px-6">
          <div className="text-4xl mb-4">😵</div>
          <h2 className="text-lg font-bold text-brand-ink mb-2">出了点小问题</h2>
          <p className="text-sm text-brand-muted text-center mb-4">
            {this.state.error?.message || '页面加载失败'}
          </p>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
            className="px-4 py-2 bg-brand-accent text-white rounded-xl text-sm font-medium"
          >
            重新加载
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
