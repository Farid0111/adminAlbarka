import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          padding: '2rem',
          background: '#0f0f12',
          color: '#f4f4f5',
          fontFamily: 'system-ui, sans-serif',
        }}>
          <h1 style={{ color: '#ef4444', marginBottom: '1rem' }}>Erreur</h1>
          <pre style={{
            background: '#18181c',
            padding: '1rem',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '14px',
            color: '#a1a1aa',
          }}>
            {this.state.error?.toString?.()}
          </pre>
          <p style={{ marginTop: '1rem', color: '#a1a1aa' }}>
            Ouvrez la console (F12) pour plus de détails.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
