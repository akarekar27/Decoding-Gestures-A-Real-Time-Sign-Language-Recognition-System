import React, { useState } from 'react'
import CameraView from './components/CameraView'

// Gestures your model was trained on
const SUPPORTED_GESTURES = [
  { emoji: '✌️', label: 'Victory' },
  { emoji: '✅', label: 'Yes' },
  { emoji: '👋', label: 'Hello' },
  { emoji: '🤟', label: 'I Love You' },
  { emoji: '👌', label: 'OK Sign' },
  { emoji: '✊', label: 'Fist' },
  { emoji: '🤚', label: 'Open Palm' },
  { emoji: '☝️', label: 'Pointing Up' },
  { emoji: '🖖', label: 'Three Fingers' },
  { emoji: '🤙', label: 'Call Me' },
  { emoji: '👍', label: 'Thumbs Up' },
  { emoji: '⚠️', label: 'Unknown Gesture' },
]

class DetectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unknown runtime error' }
  }

  componentDidCatch(error) {
    console.error('Detection page crashed:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-900/60 border border-red-400/40 rounded-2xl p-6 text-center text-white">
          <p className="text-xl font-semibold mb-2">Detection page crashed</p>
          <p className="text-sm opacity-90 mb-4">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 transition"
          >
            Retry detection view
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function App() {
  const [currentPage, setCurrentPage] = useState('home')

  if (currentPage === 'home') {
    return (
      <div className="relative min-h-screen overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-animated-gradient bg-gradient-to-br from-purple-950 via-blue-950 to-slate-900" />
        <div className="absolute inset-0 bg-grid-futuristic opacity-50" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />

        <div className="relative container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
          <div className="hero-3d-wrap max-w-5xl w-full">
            <div className="hero-3d-card text-center bg-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-cyan-300/20 shadow-2xl">
              <div className="relative h-40 md:h-48 flex items-center justify-center mb-2">
                <div className="ring-3d ring-3d-2 glow-pulse" />
                <div className="ring-3d ring-3d-1" />
                <div className="z-10 text-6xl md:text-7xl drop-shadow-lg">🤟</div>
              </div>

              <p className="inline-block mb-3 px-4 py-1 rounded-full text-xs tracking-[0.3em] uppercase bg-cyan-400/15 text-cyan-200 border border-cyan-300/30">
                Next Gen Vision AI
              </p>
              <h1 className="text-5xl md:text-7xl font-black text-white mb-4 leading-tight">
                Decoding Gestures
              </h1>
              <p className="text-lg md:text-2xl text-blue-100 font-semibold mb-3">
                Immersive Sign Recognition Experience
              </p>
              <p className="text-blue-200/90 mb-8 max-w-2xl mx-auto">
                Real-time camera tracking, ML-powered predictions, and intelligent voice feedback with a futuristic 3D interface.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {[
                  { icon: '🎯', title: `${SUPPORTED_GESTURES.length} Trained Gestures` },
                  { icon: '⚡', title: 'Ultra Fast Inference' },
                  { icon: '🔊', title: 'Live Voice Assistant' },
                ].map(({ icon, title }) => (
                  <div
                    key={title}
                    className="bg-white/10 rounded-xl p-4 border border-white/20 hover:border-cyan-300/50 hover:bg-white/15 transition"
                  >
                    <div className="text-3xl mb-2">{icon}</div>
                    <div className="text-white font-semibold">{title}</div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage('detect')}
                className="px-10 py-4 text-lg font-bold rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 hover:from-purple-600 hover:to-cyan-500 text-white transition shadow-[0_0_35px_rgba(34,211,238,0.35)]"
              >
                Launch Gesture Detection
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">

        {/* ── Header ── */}
        <header className="text-center mb-8">
          <div className="flex justify-start mb-4">
            <button
              type="button"
              onClick={() => setCurrentPage('home')}
              className="text-sm px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-blue-100 border border-white/20 transition"
            >
              ← Back to Home
            </button>
          </div>
          <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
            🤟 Decoding Gestures
          </h1>
          <p className="text-2xl text-blue-200 font-semibold">
          Real Time Sign Language Recognition
          </p>
          <p className="text-sm text-blue-300 mt-2">
            Predictions using trained Random Forest model
          </p>
        </header>

        <div className="max-w-4xl mx-auto">

          {/* ── Stats ── */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { icon: '🎯', title: `${SUPPORTED_GESTURES.length} Gestures`, sub: 'Trained Model' },
              { icon: '⚡', title: 'Real-time',  sub: 'ML Predictions' },
              { icon: '🤖', title: 'MediaPipe',  sub: '+ Random Forest' },
            ].map(({ icon, title, sub }) => (
              <div key={title} className="bg-white/10 backdrop-blur-md rounded-lg p-4 text-center border border-white/20">
                <div className="text-3xl mb-2">{icon}</div>
                <div className="text-white font-bold text-lg">{title}</div>
                <div className="text-blue-200 text-sm">{sub}</div>
              </div>
            ))}
          </div>

          {/* ── Camera ── */}
          <DetectionErrorBoundary>
            <CameraView />
          </DetectionErrorBoundary>
        </div>

        {/* ── Supported Gestures Footer ── */}
        <footer className="mt-12 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 inline-block">
            <h3 className="text-white font-semibold mb-4 text-lg">Supported Gestures</h3>
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
              {SUPPORTED_GESTURES.map(({ emoji, label }) => (
                <div
                  key={label}
                  className="text-center p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all"
                >
                  <div className="text-4xl mb-2">{emoji}</div>
                  <div className="text-blue-200 text-sm font-medium">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </footer>

      </div>
    </div>
  )
}

export default App
