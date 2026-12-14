import { useEffect, useRef, useState } from 'preact/hooks'

export function MediaTest({ video }: { video: boolean }) {
  const preview = useRef<HTMLVideoElement>(null)
  const meter = useRef<HTMLMeterElement>(null)
  const cleanup = useRef(() => {})
  const attempt = useRef(0)
  const [active, setActive] = useState(false)
  const [status, setStatus] = useState('')
  function stop() {
    attempt.current++
    cleanup.current()
    cleanup.current = () => {}
    setActive(false)
    setStatus('Stopped')
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', stop)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', stop)
    }
  }, [])
  async function start() {
    const id = ++attempt.current
    setActive(true)
    setStatus('Waiting for permission…')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video, audio: !video })
      const release = () => stream.getTracks().forEach((t) => t.stop())
      if (id !== attempt.current) {
        release()
        return
      }
      stream.getTracks().forEach((t) => (t.onended = stop))
      cleanup.current = release
      if (video) {
        const player = preview.current!
        player.srcObject = stream
        cleanup.current = () => {
          release()
          player.srcObject = null
        }
        await player.play()
      } else {
        const context = new AudioContext()
        let frame = 0
        cleanup.current = () => {
          cancelAnimationFrame(frame)
          release()
          void context.close()
          if (meter.current) meter.current.value = 0
        }
        await context.resume()
        if (id !== attempt.current) return
        const analyser = context.createAnalyser()
        context.createMediaStreamSource(stream).connect(analyser)
        const samples = new Uint8Array(analyser.fftSize)
        function draw() {
          analyser.getByteTimeDomainData(samples)
          let peak = 0
          for (const sample of samples) peak = Math.max(peak, Math.abs(sample - 128))
          if (meter.current) meter.current.value = peak / 128
          frame = requestAnimationFrame(draw)
        }
        draw()
      }
      if (id === attempt.current) setStatus(video ? 'Camera on' : 'Listening locally')
    } catch {
      if (id === attempt.current) {
        stop()
        setStatus('Could not start. Check your device and browser permissions.')
      }
    }
  }
  return (
    <>
      <div class="row">
        <button class="primary" onClick={active ? stop : start}>
          {active ? 'Stop test' : 'Start test'}
        </button>
        <span role="status">{status}</span>
      </div>
      {video ? (
        <video ref={preview} muted playsInline hidden={!active} class="wide" />
      ) : (
        <meter ref={meter} class="wide" aria-label="Microphone input level" min={0} max={1} />
      )}
    </>
  )
}

export function InputTest({ keyboard }: { keyboard: boolean }) {
  const [message, setMessage] = useState(keyboard ? 'Click here or tab here, then press a key.' : 'Move or click here.')
  return (
    <div
      class="panel pad"
      tabIndex={0}
      onKeyDown={(e) => {
        if (!keyboard || e.key === 'Tab') return
        if (!e.metaKey && !e.ctrlKey) e.preventDefault()
        setMessage(
          [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', e.code, '·', e.key]
            .filter(Boolean)
            .join(' ')
        )
      }}
      onBlur={() => setMessage('Focus here to test again.')}
      onContextMenu={(e) => {
        if (!keyboard) e.preventDefault()
      }}
      onPointerDown={(e) => {
        if (!keyboard)
          setMessage(
            e.pointerType + ' · ' + (['Left', 'Middle', 'Right', 'Back', 'Forward'][e.button] ?? e.button) + ' button'
          )
      }}
      onPointerMove={(e) => {
        if (!keyboard && !e.buttons) setMessage(e.pointerType + ' · X ' + e.offsetX + ' · Y ' + e.offsetY)
      }}
      onWheel={(e) => {
        if (!keyboard) setMessage('Wheel ΔX ' + e.deltaX + ' · ΔY ' + e.deltaY)
      }}
    >
      <output class="value">{message}</output>
    </div>
  )
}
