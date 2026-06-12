import { Component, ReactNode, ErrorInfo } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), component: 'ErrorBoundary', error: error.message, stack: info.componentStack }))
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center', padding: '0 16px' }}>
          <h2>Đã xảy ra lỗi</h2>
          <p style={{ color: '#6b7280' }}>Vui lòng tải lại trang hoặc liên hệ quản trị viên.</p>
          <button onClick={() => this.setState({ hasError: false })} style={{ padding: '8px 20px', cursor: 'pointer', borderRadius: 6 }}>
            Thử lại
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
