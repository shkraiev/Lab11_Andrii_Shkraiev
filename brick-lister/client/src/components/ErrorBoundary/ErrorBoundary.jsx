import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  handleReset = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            maxWidth: 560,
            margin: '4rem auto',
            padding: '2rem',
            background: '#fff5f5',
            border: '1px solid #ffd6d6',
            borderRadius: 10,
            color: '#6b1d1d',
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.4rem' }}>
            Coś poszło nie tak
          </h1>
          <p style={{ margin: '0 0 1.25rem', color: '#8a4a4a' }}>
            {this.state.error.message || 'Nieoczekiwany błąd aplikacji.'}
          </p>
          <button
            type="button"
            onClick={() => {
              this.handleReset()
              window.location.href = '/'
            }}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #6b1d1d',
              borderRadius: 6,
              background: 'transparent',
              color: '#6b1d1d',
              fontWeight: 500,
            }}
          >
            Wróć na stronę główną
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
