import React from 'react';
import AlterConsoleApp from './alter/AlterConsoleApp';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error in AlterConsoleApp:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, fontFamily: 'sans-serif', maxWidth: 800, margin: '40px auto' }}>
          <h2 style={{ color: '#dc2626' }}>Une erreur s&apos;est produite lors de l&apos;affichage d&apos;ALTER</h2>
          <pre style={{ background: '#f1f5f9', color: '#0f172a', padding: 16, borderRadius: 8, overflowX: 'auto', fontSize: 13 }}>
            {this.state.error?.toString()}
            {'\n'}
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 16,
              padding: '8px 16px',
              background: '#FF6B00',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Recharger la page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AlterConsoleApp />
    </ErrorBoundary>
  );
}
