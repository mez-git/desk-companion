import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import type { Emotion } from '@shared/types'
import { ProceduralAvatar3D } from './ProceduralAvatar3D'

interface Avatar3DProps {
  url: string
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

class AvatarErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  render(): React.ReactNode {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

function RpmModel({ url, walking }: { url: string; walking: boolean }): React.JSX.Element {
  const group = useRef<Group>(null)
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => scene.clone(true), [scene])

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.getElapsedTime()
    if (walking) {
      group.current.position.y = Math.abs(Math.sin(t * 8)) * 0.06
      group.current.rotation.y = Math.sin(t * 2.2) * 0.08
      group.current.rotation.z = Math.sin(t * 8) * 0.03
    } else {
      group.current.position.y = Math.sin(t * 1.6) * 0.015
      group.current.rotation.y = Math.sin(t * 0.8) * 0.05
      group.current.rotation.z = 0
    }
  })

  return (
    <group ref={group} position={[0, -1.05, 0]} scale={1.15}>
      <primitive object={cloned} />
    </group>
  )
}

function RpmCanvas({
  url,
  walking
}: {
  url: string
  walking: boolean
}): React.JSX.Element {
  return (
    <Canvas
      camera={{ position: [0, 0.55, 2.4], fov: 35 }}
      gl={{ alpha: true, antialias: true }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
      }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 4, 3]} intensity={1.25} />
      <directionalLight position={[-2, 2, -1]} intensity={0.4} />
      <Suspense fallback={null}>
        <RpmModel url={url} walking={walking} />
      </Suspense>
    </Canvas>
  )
}

/** Prefer RPM when online; otherwise use local procedural 3D walker. */
export function Avatar3D({
  url,
  emotion,
  name,
  walking = true,
  size = 'lg'
}: Avatar3DProps): React.JSX.Element {
  const [mode, setMode] = useState<'checking' | 'rpm' | 'local'>('checking')
  const procedural = (
    <ProceduralAvatar3D emotion={emotion} name={name} walking={walking} size={size} />
  )

  useEffect(() => {
    const trimmed = url.trim()
    if (!trimmed) {
      setMode('local')
      return
    }

    let cancelled = false
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 4000)

    void (async () => {
      try {
        const res = await fetch(trimmed, {
          method: 'HEAD',
          signal: controller.signal,
          mode: 'cors'
        })
        if (!cancelled) setMode(res.ok ? 'rpm' : 'local')
      } catch {
        // Many CDNs reject HEAD / CORS — try GET range or just use local.
        try {
          const res = await fetch(trimmed, {
            method: 'GET',
            signal: controller.signal,
            mode: 'cors',
            headers: { Range: 'bytes=0-1' }
          })
          if (!cancelled) setMode(res.ok || res.status === 206 ? 'rpm' : 'local')
        } catch {
          if (!cancelled) setMode('local')
        }
      } finally {
        window.clearTimeout(timer)
      }
    })()

    return () => {
      cancelled = true
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [url])

  if (mode === 'checking' || mode === 'local' || !url.trim()) {
    return procedural
  }

  const height = size === 'lg' ? 190 : 150
  const width = size === 'lg' ? 160 : 120

  return (
    <div
      className={`char-3d char-3d-${size}`}
      style={{ height, width }}
      role="img"
      aria-label={`${name} 3D avatar`}
    >
      <AvatarErrorBoundary fallback={procedural}>
        <RpmCanvas url={url} walking={walking} />
      </AvatarErrorBoundary>
    </div>
  )
}
