import React, { useEffect, useRef, useState, useCallback } from 'react'

// ── Config ────────────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000'
const API_INTERVAL_MS = 80    // How often to call the API (~12× per second)
const SPEECH_INTERVAL_MS = 1800
const STABILITY_FRAMES_REQUIRED = 3
const UNKNOWN_GESTURE_KEY = 'unknown'

// Gesture emoji lookup (matches backend labels)
const GESTURE_MAP = {
  'Victory':     '✌️  Victory',
  'thumbs up':   '👍 Thumbs Up',
  'yes':         '✅ Yes',
  'maybe':       '🤔 Maybe',
  'hello':       '👋 Hello',
  'iloveyou':    '🤟 I Love You',
  'ok sign':     '👌 OK Sign',
  'fist':        '✊ Fist',
  'open palm':   '🤚 Open Palm',
  'point_up':    '☝️  Pointing Up',
  'three_fingers': '🖖 Three Fingers',
  'call_me':       '🤙 Call Me',
  [UNKNOWN_GESTURE_KEY]: '⚠️ Unknown Gesture',
}
const RULE_GESTURE_CONFIDENCE_THRESHOLD = 90

const CLEAN_GESTURE_TEXT = {
  'Victory': 'victory',
  'thumbs up': 'thumbs up',
  'yes': 'yes',
  'maybe': 'maybe',
  'hello': 'hello',
  'iloveyou': 'i love you',
  'ok sign': 'ok sign',
  'fist': 'fist',
  'open palm': 'open palm',
  'point_up': 'pointing up',
  'three_fingers': 'three fingers',
  'call_me': 'call me',
  [UNKNOWN_GESTURE_KEY]: 'unknown',
}

// ── Component ─────────────────────────────────────────────────────────────────
const CameraView = () => {
  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const cameraRef  = useRef(null)
  const handsRef   = useRef(null)
  const lastApiRef = useRef(0)        // timestamp of last API call
  const pendingRef = useRef(false)    // prevent overlapping API calls
  const lastSpokenRef = useRef({ text: '', ts: 0 })
  const stableRef = useRef({ label: null, count: 0, committed: null })
  const motionRef = useRef({})

  const [gesture,    setGesture]    = useState('Show your hand…')
  const [confidence, setConfidence] = useState(null)
  const [isLoading,  setIsLoading]  = useState(true)
  const [error,      setError]      = useState(null)
  const [apiStatus,  setApiStatus]  = useState('connecting') // connecting | ok | error
  const [history,    setHistory]    = useState([])
  const [handCount,  setHandCount]  = useState(0)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [voiceSupported] = useState(
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  )
  const [detectionSource, setDetectionSource] = useState('none') // model | rule | none
  const [sentence, setSentence] = useState('')
  const [autoSentenceMode, setAutoSentenceMode] = useState(true)
  const [handDetections, setHandDetections] = useState([])

  const getDistance = useCallback((a, b) => {
    const dx = a.x - b.x
    const dy = a.y - b.y
    const dz = (a.z || 0) - (b.z || 0)
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }, [])

  const detectRuleBasedGesture = useCallback((landmarks, handIdx = 0) => {
    if (!landmarks || landmarks.length < 21) return null

    const thumbTip = landmarks[4]
    const thumbIp = landmarks[3]
    const indexMcp = landmarks[5]
    const indexPip = landmarks[6]
    const indexTip = landmarks[8]
    const middlePip = landmarks[10]
    const middleTip = landmarks[12]
    const ringPip = landmarks[14]
    const ringTip = landmarks[16]
    const pinkyPip = landmarks[18]
    const pinkyTip = landmarks[20]

    const indexUp = indexTip.y < indexPip.y
    const middleUp = middleTip.y < middlePip.y
    const ringUp = ringTip.y < ringPip.y
    const pinkyUp = pinkyTip.y < pinkyPip.y
    const thumbOpen = Math.abs(thumbTip.x - thumbIp.x) > 0.035

    const allFingersUp = thumbOpen && indexUp && middleUp && ringUp && pinkyUp
    const allFingersDown = !thumbOpen && !indexUp && !middleUp && !ringUp && !pinkyUp
    const okPinch = getDistance(thumbTip, indexTip) < 0.06
    const palmScale = getDistance(indexMcp, pinkyPip)
    const isILoveYou = thumbOpen && indexUp && !middleUp && !ringUp && pinkyUp

    const wrist = landmarks[0]
    const key = `h${handIdx}`
    if (!motionRef.current[key]) motionRef.current[key] = { x: [], y: [] }
    motionRef.current[key].x.push(wrist.x)
    motionRef.current[key].y.push(wrist.y)
    if (motionRef.current[key].x.length > 10) motionRef.current[key].x.shift()
    if (motionRef.current[key].y.length > 10) motionRef.current[key].y.shift()
    const xRange = Math.max(...motionRef.current[key].x) - Math.min(...motionRef.current[key].x)
    const yRange = Math.max(...motionRef.current[key].y) - Math.min(...motionRef.current[key].y)

    if (thumbOpen && !indexUp && !middleUp && !ringUp && !pinkyUp) return 'thumbs up'
    if (isILoveYou) return 'iloveyou'
    if (allFingersUp && xRange > 0.12) return 'hello'
    if (allFingersDown && yRange > 0.08) return 'yes'
    if (allFingersUp) return 'open palm'
    if (allFingersDown) return 'fist'
    if (okPinch && middleUp && ringUp && pinkyUp) return 'ok sign'
    if (indexUp && middleUp && ringUp && !pinkyUp && !thumbOpen) return 'three_fingers'
    if (indexUp && middleUp && ringUp && pinkyUp && !thumbOpen) return 'hello'
    if (indexUp && !middleUp && !ringUp && pinkyUp) return 'yes'
    if (!indexUp && !middleUp && !ringUp && pinkyUp && thumbOpen && palmScale > 0.08) return 'call_me'

    return null
  }, [getDistance])

  const normalizeModelGesture = useCallback((gestureKey) => {
    if (gestureKey === 'thumbs down') return 'maybe'
    return gestureKey
  }, [])

  const speakGesture = useCallback((text) => {
    if (!voiceEnabled || !voiceSupported || !text || text === 'No hand detected') return

    const now = Date.now()
    const isSameGesture = lastSpokenRef.current.text === text
    if (isSameGesture && now - lastSpokenRef.current.ts < SPEECH_INTERVAL_MS) return

    lastSpokenRef.current = { text, ts: now }

    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return
    window.speechSynthesis.cancel()
    const utterance = new window.SpeechSynthesisUtterance(text.replace(/[^\w\s]/g, '').trim())
    utterance.rate = 1
    utterance.pitch = 1
    utterance.volume = 1
    window.speechSynthesis.speak(utterance)
  }, [voiceEnabled, voiceSupported])

  const appendToSentence = useCallback((gestureKey) => {
    const token = CLEAN_GESTURE_TEXT[gestureKey] || gestureKey
    if (!token) return
    setSentence(prev => `${prev}${prev ? ' ' : ''}${token}`)
  }, [])

  const commitGesture = useCallback((gestureKey, source, modelConfidence) => {
    const display = GESTURE_MAP[gestureKey] || gestureKey
    setGesture(display)
    setDetectionSource(source)
    setConfidence(modelConfidence)
    speakGesture(display)
    setHistory(prev => {
      const next = [{ label: `${display} (${source})`, time: new Date().toLocaleTimeString() }, ...prev]
      return next.slice(0, 6)
    })
    if (autoSentenceMode) appendToSentence(gestureKey)
  }, [appendToSentence, autoSentenceMode, speakGesture])

  const processGestureWithStability = useCallback((gestureKey, source, modelConfidence) => {
    if (!gestureKey) return

    if (stableRef.current.label === gestureKey) {
      stableRef.current.count += 1
    } else {
      stableRef.current = { label: gestureKey, count: 1, committed: stableRef.current.committed }
    }

    const isStable = stableRef.current.count >= STABILITY_FRAMES_REQUIRED
    const isAlreadyCommitted = stableRef.current.committed === gestureKey
    if (isStable && !isAlreadyCommitted) {
      stableRef.current.committed = gestureKey
      commitGesture(gestureKey, source, modelConfidence)
    }
  }, [commitGesture])

  // ── API health check ─────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then(r => r.ok ? setApiStatus('ok') : setApiStatus('error'))
      .catch(() => setApiStatus('error'))
  }, [])

  // ── Send landmarks to Flask API ──────────────────────────────────────────
  const sendToAPI = useCallback(async (landmarkArray, ruleGesture) => {
    if (pendingRef.current) return
    const now = Date.now()
    if (now - lastApiRef.current < API_INTERVAL_MS) return

    lastApiRef.current = now
    pendingRef.current = true

    try {
      const res = await fetch(`${API_BASE}/predict_landmarks`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ landmarks: landmarkArray }),
      })
      const data = await res.json()

      if (data.gesture) {
        const modelConfidence = data.confidence ? Math.round(data.confidence * 100) : null
        const shouldUseRuleGesture =
          !!ruleGesture && (modelConfidence === null || modelConfidence < RULE_GESTURE_CONFIDENCE_THRESHOLD)
        let finalGesture = shouldUseRuleGesture ? ruleGesture : normalizeModelGesture(data.gesture)
        if (!finalGesture || (modelConfidence !== null && modelConfidence < 45 && !ruleGesture)) {
          finalGesture = UNKNOWN_GESTURE_KEY
        }
        const source = shouldUseRuleGesture ? 'rule' : 'model'
        processGestureWithStability(finalGesture, source, modelConfidence)
        setApiStatus('ok')
      }
    } catch {
      setApiStatus('error')
      if (ruleGesture) {
        processGestureWithStability(ruleGesture, 'rule', null)
      } else {
        processGestureWithStability(UNKNOWN_GESTURE_KEY, 'rule', null)
      }
    } finally {
      pendingRef.current = false
    }
  }, [normalizeModelGesture, processGestureWithStability])

  // ── MediaPipe init ───────────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true

    const init = async () => {
      try {
        if (!window.Hands || !window.Camera) {
          throw new Error('MediaPipe libraries not loaded. Check your index.html script tags.')
        }

        const video  = videoRef.current
        const canvas = canvasRef.current
        if (!video || !canvas) throw new Error('DOM elements not ready')

        const ctx = canvas.getContext('2d')

        // ── MediaPipe Hands ──────────────────────────────────────────────
        const hands = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        })
        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.6,
        })

        hands.onResults((results) => {
          if (!mounted) return

          try {
            // Draw camera feed
            ctx.save()
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height)

            if (results.multiHandLandmarks?.length > 0) {
              setHandCount(results.multiHandLandmarks.length)

              const handLabels = []
              for (const [idx, landmarks] of results.multiHandLandmarks.entries()) {
                // Draw skeleton only if drawing utils are available
                if (window.drawConnectors && window.drawLandmarks && window.HAND_CONNECTIONS) {
                  window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
                    color: '#00FFD1', lineWidth: 4
                  })
                  window.drawLandmarks(ctx, landmarks, {
                    color: '#FF00FF', fillColor: '#00FFFF', lineWidth: 2, radius: 5
                  })
                }

                // Flatten to [x0,y0,z0, ..., x20,y20,z20]
                const flat = landmarks.flatMap(lm => [lm.x, lm.y, lm.z])
                const ruleGesture = detectRuleBasedGesture(landmarks, idx)
                handLabels.push({
                  hand: idx + 1,
                  label: GESTURE_MAP[ruleGesture || UNKNOWN_GESTURE_KEY] || UNKNOWN_GESTURE_KEY,
                })
                // Use API only for first hand; rules still run for all hands.
                if (idx === 0) sendToAPI(flat, ruleGesture)
              }
              setHandDetections(handLabels)
            } else {
              setHandCount(0)
              setGesture('No hand detected')
              setConfidence(null)
              setDetectionSource('none')
              setHandDetections([])
              stableRef.current = { label: null, count: 0, committed: null }
              motionRef.current = {}
            }

            ctx.restore()
          } catch (drawErr) {
            console.error('Frame processing failed:', drawErr)
            setError('Frame processing error. Please refresh and allow camera access.')
          }
        })

        handsRef.current = hands

        // ── Camera ───────────────────────────────────────────────────────
        const camera = new window.Camera(video, {
          onFrame: async () => {
            if (mounted && handsRef.current) {
              await handsRef.current.send({ image: video })
            }
          },
          width: 1280, height: 720,
        })
        cameraRef.current = camera
        await camera.start()

        if (mounted) setIsLoading(false)
      } catch (err) {
        console.error(err)
        if (mounted) { setError(err.message); setIsLoading(false) }
      }
    }

    const t = setTimeout(init, 150)
    return () => {
      mounted = false
      clearTimeout(t)
      cameraRef.current?.stop()
      handsRef.current?.close()
      if (voiceSupported) {
        window.speechSynthesis.cancel()
      }
    }
  }, [detectRuleBasedGesture, sendToAPI, voiceSupported])

  // ── Render ───────────────────────────────────────────────────────────────
  const confColor =
    confidence >= 80 ? 'bg-green-500' :
    confidence >= 60 ? 'bg-yellow-500' : 'bg-red-400'

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl border border-white/20">

      {/* ── API Status Badge ── */}
      <div className="flex justify-between items-center mb-3 gap-3">
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${
          apiStatus === 'ok'
            ? 'bg-green-500/20 text-green-300 border border-green-500/40'
            : apiStatus === 'error'
            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
            : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'
        }`}>
          {apiStatus === 'ok' ? '🟢 API Connected' : apiStatus === 'error' ? '🔴 API Offline' : '🟡 Connecting…'}
        </span>

        <span className={`text-xs px-3 py-1 rounded-full font-medium border ${
          detectionSource === 'model'
            ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
            : detectionSource === 'rule'
            ? 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40'
            : 'bg-white/10 text-blue-100 border-white/20'
        }`}>
          {detectionSource === 'model' ? '🧠 Model' : detectionSource === 'rule' ? '📐 Rule' : '— Source'}
        </span>

        <button
          type="button"
          onClick={() => setVoiceEnabled(v => !v)}
          disabled={!voiceSupported}
          className={`text-xs px-3 py-1 rounded-full border transition ${
            voiceSupported
              ? voiceEnabled
                ? 'bg-blue-500/20 text-blue-200 border-blue-400/40 hover:bg-blue-500/30'
                : 'bg-white/10 text-blue-200 border-white/20 hover:bg-white/20'
              : 'bg-gray-500/20 text-gray-300 border-gray-400/30 cursor-not-allowed'
          }`}
        >
          {voiceSupported ? (voiceEnabled ? '🔊 Voice On' : '🔇 Voice Off') : 'Voice Unsupported'}
        </button>
      </div>

      {/* ── Canvas ── */}
      <div className="relative rounded-xl overflow-hidden shadow-2xl">
        <video ref={videoRef} className="hidden" playsInline />
        <canvas
          ref={canvasRef}
          width={1280} height={720}
          className="w-full rounded-xl"
          style={{ aspectRatio: '16/9' }}
        />

        {/* Loading */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-purple-400 mx-auto mb-3" />
              <p className="text-base">Starting camera…</p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 rounded-xl p-6">
            <div className="text-white text-center">
              <p className="text-2xl mb-2">⚠️ Camera Error</p>
              <p className="text-sm opacity-80">{error}</p>
            </div>
          </div>
        )}

        {/* ── Gesture Overlay ── */}
        {!isLoading && !error && (
          <div className="absolute top-3 left-3 right-3">
            <div className="bg-black/60 backdrop-blur-md rounded-xl px-4 py-3 text-center border border-white/20">
              <p className="text-xs text-purple-200 uppercase tracking-widest mb-1">Detected Gesture</p>
              <p className="text-3xl font-extrabold text-white drop-shadow-lg leading-none">{gesture}</p>

              {confidence !== null && (
                <div className="mt-2">
                  <div className="w-full bg-white/10 rounded-full h-1.5">
                    <div
                      className={`${confColor} h-1.5 rounded-full transition-all duration-300`}
                      style={{ width: `${confidence}%` }}
                    />
                  </div>
                  <p className="text-xs text-blue-200 mt-1">Model confidence: {confidence}%</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hand count */}
        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1 text-sm text-white">
          👋 {handCount} hand{handCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* ── Recent detections ── */}
      {history.length > 0 && (
        <div className="mt-4">
          <p className="text-blue-300 text-xs uppercase tracking-wider mb-2">Recent detections</p>
          <div className="flex flex-wrap gap-2">
            {history.map((h, i) => (
              <span
                key={i}
                className={`text-xs px-2 py-1 rounded-full border transition-opacity ${
                  i === 0
                    ? 'bg-purple-600/60 text-white border-purple-400/60'
                    : 'bg-white/5 text-blue-200 border-white/10 opacity-60'
                }`}
              >
                {h.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {handDetections.length > 0 && (
        <div className="mt-3">
          <p className="text-blue-300 text-xs uppercase tracking-wider mb-2">Per-hand detection</p>
          <div className="flex flex-wrap gap-2">
            {handDetections.map((item) => (
              <span key={item.hand} className="text-xs px-2 py-1 rounded-full bg-white/10 text-blue-100 border border-white/20">
                Hand {item.hand}: {item.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 bg-black/30 border border-white/20 rounded-xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-blue-200 text-xs uppercase tracking-wider">Sentence mode</p>
          <label className="text-xs text-blue-100 flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoSentenceMode}
              onChange={(e) => setAutoSentenceMode(e.target.checked)}
            />
            Auto add stable gestures
          </label>
        </div>
        <div className="min-h-12 bg-white/5 rounded-lg px-3 py-2 text-sm text-white border border-white/10">
          {sentence || 'Your detected gesture sentence will appear here...'}
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          <button
            type="button"
            onClick={() => setSentence('')}
            className="text-xs px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-blue-100 border border-white/20"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              if (voiceSupported && voiceEnabled && sentence) {
                window.speechSynthesis.cancel()
                const utterance = new window.SpeechSynthesisUtterance(sentence)
                window.speechSynthesis.speak(utterance)
              }
            }}
            className="text-xs px-3 py-1 rounded-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-100 border border-blue-400/40"
          >
            Speak sentence
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-blue-300 text-sm">
        Point your hand at the camera • Predictions powered by your trained ML model
      </p>
    </div>
  )
}

export default CameraView
