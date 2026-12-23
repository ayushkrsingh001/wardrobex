import { Component } from 'react';

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error, info) {
    console.error('WardrobeX ErrorBoundary caught:', error, info);
  }

  handleRecover = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore cleanup errors
    }
    window.location.replace('/home');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            background: '#FAFAFA',
            color: '#111111',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            gap: '14px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
            WardrobeX needs a quick refresh
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#6B6661', maxWidth: '340px' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            style={{
              marginTop: '6px',
              padding: '12px 22px',
              borderRadius: '10px',
              border: 'none',
              background: '#111111',
              color: '#FAF7F2',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload WardrobeX
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
