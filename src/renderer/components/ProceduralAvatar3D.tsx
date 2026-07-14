import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group, Mesh } from 'three'
import type { Emotion } from '@shared/types'

interface ProceduralAvatarProps {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

function Limb({
  color,
  args,
  position,
  rotation
}: {
  color: string
  args: [number, number, number]
  position: [number, number, number]
  rotation?: [number, number, number]
}): React.JSX.Element {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <capsuleGeometry args={[args[0], args[1], 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
    </mesh>
  )
}

function Face({ emotion }: { emotion: Emotion }): React.JSX.Element {
  const browY = emotion === 'angry' ? 0.12 : 0.14
  const browRot = emotion === 'angry' ? 0.35 : emotion === 'sleepy' ? -0.15 : 0
  const mouthY = emotion === 'disappointed' ? -0.08 : -0.06
  const mouthScale =
    emotion === 'excited' ? 1.3 : emotion === 'happy' ? 1.1 : emotion === 'angry' ? 0.7 : 1

  return (
    <group position={[0, 0.12, 0.28]}>
      {/* Eyes */}
      <mesh position={[-0.1, 0.06, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#1c2b30" />
      </mesh>
      <mesh position={[0.1, 0.06, 0]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#1c2b30" />
      </mesh>
      {/* Brows */}
      <mesh position={[-0.1, browY, 0.02]} rotation={[0, 0, browRot]}>
        <boxGeometry args={[0.1, 0.02, 0.02]} />
        <meshStandardMaterial color="#2a2018" />
      </mesh>
      <mesh position={[0.1, browY, 0.02]} rotation={[0, 0, -browRot]}>
        <boxGeometry args={[0.1, 0.02, 0.02]} />
        <meshStandardMaterial color="#2a2018" />
      </mesh>
      {/* Mouth */}
      <mesh position={[0, mouthY, 0]} scale={[mouthScale, emotion === 'disappointed' ? -1 : 1, 1]}>
        <torusGeometry args={[0.06, 0.015, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#c45c5c" />
      </mesh>
    </group>
  )
}

function WalkingHuman({
  emotion,
  walking
}: {
  emotion: Emotion
  walking: boolean
}): React.JSX.Element {
  const root = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const torso = useRef<Mesh>(null)

  const skin = '#e8b48a'
  const hoodie = '#2d7a55'
  const pants = '#2a3f4a'
  const hair = '#2a2018'
  const shoes = '#141a1e'

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const speed = walking ? (emotion === 'sleepy' ? 5 : emotion === 'angry' ? 10 : 8) : 1.5
    const amp = walking ? 0.7 : 0.08

    if (root.current) {
      root.current.position.y = walking ? Math.abs(Math.sin(t * speed)) * 0.05 : Math.sin(t * 1.4) * 0.01
      root.current.rotation.y = walking ? Math.sin(t * 1.8) * 0.12 : Math.sin(t * 0.6) * 0.08
    }
    if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * speed) * amp
    if (rightArm.current) rightArm.current.rotation.x = Math.sin(t * speed + Math.PI) * amp
    if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * speed + Math.PI) * amp * 0.95
    if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * speed) * amp * 0.95
    if (torso.current && walking) {
      torso.current.rotation.z = Math.sin(t * speed) * 0.04
    }
  })

  const shadow = useMemo(() => true, [])

  return (
    <group ref={root} position={[0, -1.15, 0]} scale={1.05}>
      {/* Ground shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow={shadow}>
        <circleGeometry args={[0.35, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} />
      </mesh>

      {/* Legs */}
      <group ref={leftLeg} position={[-0.12, 0.55, 0]}>
        <Limb color={pants} args={[0.08, 0.35, 0]} position={[0, -0.25, 0]} />
        <mesh position={[0, -0.48, 0.04]}>
          <boxGeometry args={[0.16, 0.08, 0.24]} />
          <meshStandardMaterial color={shoes} roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.12, 0.55, 0]}>
        <Limb color={pants} args={[0.08, 0.35, 0]} position={[0, -0.25, 0]} />
        <mesh position={[0, -0.48, 0.04]}>
          <boxGeometry args={[0.16, 0.08, 0.24]} />
          <meshStandardMaterial color={shoes} roughness={0.7} />
        </mesh>
      </group>

      {/* Hip / torso */}
      <mesh ref={torso} position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.35, 8, 16]} />
        <meshStandardMaterial color={hoodie} roughness={0.5} />
      </mesh>

      {/* Arms */}
      <group ref={leftArm} position={[-0.32, 1.15, 0]}>
        <Limb color={skin} args={[0.06, 0.32, 0]} position={[0, -0.22, 0]} />
      </group>
      <group ref={rightArm} position={[0.32, 1.15, 0]}>
        <Limb color={skin} args={[0.06, 0.32, 0]} position={[0, -0.22, 0]} />
      </group>

      {/* Neck + head */}
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.12, 12]} />
        <meshStandardMaterial color={skin} />
      </mesh>
      <group position={[0, 1.52, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial color={skin} roughness={0.45} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 0.08, -0.02]}>
          <sphereGeometry args={[0.23, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={hair} roughness={0.85} />
        </mesh>
        <Face emotion={emotion} />
      </group>
    </group>
  )
}

export function ProceduralAvatar3D({
  emotion,
  name,
  walking = true,
  size = 'lg'
}: ProceduralAvatarProps): React.JSX.Element {
  const height = size === 'lg' ? 190 : 150
  const width = size === 'lg' ? 160 : 120

  return (
    <div
      className={`char-3d char-3d-${size}`}
      style={{ height, width }}
      role="img"
      aria-label={`${name} 3D avatar`}
    >
      <Canvas
        camera={{ position: [0, 0.7, 2.8], fov: 35 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
        dpr={[1, 1.75]}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 5, 2]} intensity={1.35} castShadow />
        <directionalLight position={[-2, 2, -2]} intensity={0.35} />
        <WalkingHuman emotion={emotion} walking={walking} />
      </Canvas>
    </div>
  )
}
