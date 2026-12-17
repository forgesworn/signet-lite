import { useEffect, useRef, useState } from 'react'

import type { Camera } from '@forgesworn/qr/camera'

/** Return only the first payload accepted by the pairing validator. */
export function QrScanner({ accept, onResult, onCancel }: {
  accept: (text: string) => string | null
  onResult: (value: string) => void
  onCancel: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // Hold the callbacks in refs so the camera effect runs exactly once (inline callbacks would
  // otherwise restart the stream on every render).
  const acceptRef = useRef(accept); acceptRef.current = accept
  const onResultRef = useRef(onResult); onResultRef.current = onResult
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let camera: Camera | undefined
    let cancelled = false
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This device's camera isn't available here — paste the link instead.")
      return
    }
    const failed = () => {
      if (!cancelled) setError('Camera access was blocked. Allow the camera in your browser, or paste the link instead.')
    }
    void import('@forgesworn/qr/camera').then(({ start }) => {
      if (cancelled || !videoRef.current) return
      camera = start(videoRef.current, text => {
        const value = acceptRef.current(text)
        if (value) {
          camera?.stop()
          onResultRef.current(value)
        }
      }, { onError: failed })
    }).catch(failed)
    return () => {
      cancelled = true
      camera?.stop()
    }
  }, [])

  return (
    <main className="page fade-in">
      <h2 className="section-title">Scan the app's QR code</h2>
      {error ? (
        <p role="alert" style={{ color: 'var(--danger)', fontSize: 13, margin: '8px 0 16px', lineHeight: 1.5 }}>{error}</p>
      ) : (
        <>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 0, marginBottom: 12 }}>
            Point your camera at the connection QR code shown by the app.
          </p>
          <video
            ref={videoRef}
            playsInline
            muted
            aria-label="Camera preview"
            style={{ width: '100%', borderRadius: 12, background: '#000', aspectRatio: '1 / 1', objectFit: 'cover' }}
          />
        </>
      )}
      <button className="btn btn-ghost" style={{ width: '100%', marginTop: 12 }} onClick={onCancel}>Cancel</button>
    </main>
  )
}
