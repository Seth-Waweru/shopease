import { Component } from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-dark-50 p-8">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-6">⚠️</div>
            <h1 className="font-display text-3xl font-bold text-dark-900 mb-3">Something went wrong</h1>
            <p className="text-dark-500 mb-2">An unexpected error occurred. Our team has been notified.</p>
            {process.env.NODE_ENV === 'development' && (
              <details className="text-left bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-xs font-mono text-red-700">
                <summary className="cursor-pointer font-semibold mb-2">Error details</summary>
                {this.state.error?.toString()}
              </details>
            )}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="btn-primary"
              >
                Try Again
              </button>
              <Link to="/" className="btn-outline">Go Home</Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
