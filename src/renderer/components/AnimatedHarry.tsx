import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import type { AnimationAction, Group } from 'three'
import type { Emotion } from '@shared/types'
import { WizardAvatar } from './WizardAvatar'
import { RenderErrorBoundary } from './RenderErrorBoundary'

interface Props {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

/** Optional Mixamo GLB — see public/models/README.md. No file = no 3D canvas. */
const MODEL_URL = '/models/harry.glb'

function pickAction(
  actions: Record<string, AnimationAction | null | undefined>,
  walking: boolean
): string | null {
  const names = Object.keys(actions)
  if (names.length === 0) return null
  const lower = names.map((n) => n.toLowerCase())
  if (walking) {
    return (
      names.find((_, i) => lower[i].includes('walk')) ||
      names.find((_, i) => lower[i].includes('run')) ||
      names[0]
    )
  }
  return (
    names.find((_, i) => lower[i].includes('idle')) ||
    names.find((_, i) => lower[i].includes('stand')) ||
    names[0]
  )
}

function RiggedHarry({ walking }: { walking: boolean }): React.JSX.Element {
  const group = useRef<Group>(null)
  const { scene, animations } = useGLTF(MODEL_URL)
  const { actions } = useAnimations(animations, group)

  useEffect(() => {
    const name = pickAction(actions, walking)
    if (!name || !actions[name]) return
    Object.values(actions).forEach((a) => a?.fadeOut(0.2))
    actions[name]?.reset().fadeIn(0.25).play()
  }, [actions, walking])

  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.rotation.y = walking ? Math.sin(clock.elapsedTime * 1.5) * 0.08 : 0.2
  })

  return (
    <group ref={group} position={[0, -1.1, 0]} scale={1.15} dispose={null}>
      <primitive object={scene} />
    </group>
  )
}

function TransparentCanvas({
  walking,
  height,
  width
}: {
  walking: boolean
  height: number
  width: number
}): React.JSX.Element {
  return (
    <div className="harry-canvas" style={{ height, width }}>
      <Canvas
        camera={{ position: [0, 1.1, 2.8], fov: 30 }}
        gl={{ alpha: true, antialias: true, premultipliedAlpha: false }}
        style={{ background: 'transparent', width: '100%', height: '100%' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.domElement.style.background = 'transparent'
        }}
        dpr={[1, 1.75]}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 2]} intensity={1.4} />
        <directionalLight position={[-2, 2, 1]} intensity={0.5} />
        <Suspense fallback={null}>
          <RiggedHarry walking={walking} />
        </Suspense>
      </Canvas>
    </div>
  )
}

/**
 * Loads Mixamo `public/models/harry.glb`. Falls back to CSS wizard if missing/broken.
 */
export function AnimatedHarry({ emotion, name, walking = false, size = 'lg' }: Props): React.JSX.Element {
  const height = size === 'lg' ? 240 : 180
  const width = size === 'lg' ? 180 : 140
  const fallback = <WizardAvatar emotion={emotion} name={name} walking={walking} size={size} />

  return (
    <RenderErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <TransparentCanvas walking={walking} height={height} width={width} />
      </Suspense>
    </RenderErrorBoundary>
  )
}
