import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { Emotion } from '@shared/types'

interface Harry3DProps {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

/** Bright Gryffindor wizard — face/glasses/scarf readable (not a black blob). */
function HarryModel({ emotion, walking }: { emotion: Emotion; walking: boolean }): React.JSX.Element {
  const root = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const speed = walking ? 7.5 : 1.5
    const amp = walking ? 0.55 : 0.05

    if (root.current) {
      root.current.position.y = walking ? Math.abs(Math.sin(t * speed)) * 0.04 : Math.sin(t * 1.4) * 0.01
      root.current.rotation.y = walking ? 0.15 + Math.sin(t * 2) * 0.06 : Math.sin(t * 0.6) * 0.05
    }
    if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * speed) * amp
    if (rightArm.current) rightArm.current.rotation.x = Math.sin(t * speed + Math.PI) * amp
    if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * speed + Math.PI) * amp * 0.85
    if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * speed) * amp * 0.85
  })

  const smile = emotion === 'happy' || emotion === 'excited'
  const mad = emotion === 'angry'
  const sleepy = emotion === 'sleepy'

  return (
    <group ref={root} position={[0, -0.85, 0]} scale={1.2}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42, 28]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} />
      </mesh>

      {/* Legs — charcoal pants (not pure black robe) */}
      <group ref={leftLeg} position={[-0.14, 0.48, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 12]} />
          <meshStandardMaterial color="#3a4550" roughness={0.65} />
        </mesh>
        <mesh position={[0.02, -0.4, 0.06]}>
          <boxGeometry args={[0.15, 0.07, 0.24]} />
          <meshStandardMaterial color="#1e1e1e" />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.14, 0.48, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 12]} />
          <meshStandardMaterial color="#3a4550" roughness={0.65} />
        </mesh>
        <mesh position={[-0.02, -0.4, 0.06]}>
          <boxGeometry args={[0.15, 0.07, 0.24]} />
          <meshStandardMaterial color="#1e1e1e" />
        </mesh>
      </group>

      {/* Gryffindor sweater (readable red) */}
      <mesh position={[0, 0.88, 0]}>
        <capsuleGeometry args={[0.25, 0.34, 8, 16]} />
        <meshStandardMaterial color="#8b0000" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.95, 0.23]}>
        <boxGeometry args={[0.16, 0.2, 0.03]} />
        <meshStandardMaterial color="#d4af37" metalness={0.35} roughness={0.4} />
      </mesh>

      {/* Scarf stripes */}
      <mesh position={[0, 1.18, 0.02]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[0.21, 0.06, 10, 24]} />
        <meshStandardMaterial color="#740001" />
      </mesh>
      {[ -0.1, 0, 0.1 ].map((x) => (
        <mesh key={x} position={[x, 1.05, 0.22]}>
          <boxGeometry args={[0.07, 0.16, 0.04]} />
          <meshStandardMaterial color={x === 0 ? '#d4af37' : '#740001'} />
        </mesh>
      ))}

      {/* Arms — skin tone */}
      <group ref={leftArm} position={[-0.36, 1.08, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
          <meshStandardMaterial color="#f0c29a" roughness={0.45} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.36, 1.08, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
          <meshStandardMaterial color="#f0c29a" roughness={0.45} />
        </mesh>
        <mesh position={[0.02, -0.36, 0.1]} rotation={[0.5, 0, 0.2]}>
          <cylinderGeometry args={[0.012, 0.018, 0.4, 8]} />
          <meshStandardMaterial color="#8b5a2b" />
        </mesh>
      </group>

      <mesh position={[0, 1.24, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.1, 12]} />
        <meshStandardMaterial color="#f0c29a" />
      </mesh>

      {/* Head — large & forward so it reads clearly */}
      <group position={[0, 1.5, 0.05]}>
        <mesh>
          <sphereGeometry args={[0.26, 32, 32]} />
          <meshStandardMaterial color="#f0c29a" roughness={0.4} />
        </mesh>

        <mesh position={[0, 0.1, -0.02]}>
          <sphereGeometry args={[0.27, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#2b1d14" roughness={0.85} />
        </mesh>
        <mesh position={[-0.18, 0.0, 0.06]} rotation={[0.1, 0, 0.5]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
        <mesh position={[0.18, 0.0, 0.06]} rotation={[0.1, 0, -0.5]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>

        {/* Scar */}
        <mesh position={[-0.09, 0.1, 0.23]} rotation={[0, 0, -0.55]}>
          <boxGeometry args={[0.018, 0.09, 0.012]} />
          <meshStandardMaterial color="#c05050" />
        </mesh>
        <mesh position={[-0.05, 0.05, 0.23]} rotation={[0, 0, 0.75]}>
          <boxGeometry args={[0.018, 0.055, 0.012]} />
          <meshStandardMaterial color="#c05050" />
        </mesh>

        {/* Round glasses */}
        <mesh position={[-0.09, 0.02, 0.23]}>
          <torusGeometry args={[0.06, 0.01, 10, 24]} />
          <meshStandardMaterial color="#111" metalness={0.6} />
        </mesh>
        <mesh position={[0.09, 0.02, 0.23]}>
          <torusGeometry args={[0.06, 0.01, 10, 24]} />
          <meshStandardMaterial color="#111" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, 0.23]}>
          <boxGeometry args={[0.045, 0.01, 0.01]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[-0.09, 0.02, 0.235]}>
          <circleGeometry args={[0.05, 20]} />
          <meshStandardMaterial color="#cfe6ff" transparent opacity={0.4} />
        </mesh>
        <mesh position={[0.09, 0.02, 0.235]}>
          <circleGeometry args={[0.05, 20]} />
          <meshStandardMaterial color="#cfe6ff" transparent opacity={0.4} />
        </mesh>

        <mesh position={[-0.09, 0.02, 0.24]}>
          <sphereGeometry args={[sleepy ? 0.012 : 0.025, 12, 12]} />
          <meshStandardMaterial color="#1a2830" />
        </mesh>
        <mesh position={[0.09, 0.02, 0.24]}>
          <sphereGeometry args={[sleepy ? 0.012 : 0.025, 12, 12]} />
          <meshStandardMaterial color="#1a2830" />
        </mesh>

        <mesh position={[-0.09, mad ? 0.09 : 0.11, 0.23]} rotation={[0, 0, mad ? 0.45 : 0]}>
          <boxGeometry args={[0.09, 0.014, 0.012]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
        <mesh position={[0.09, mad ? 0.09 : 0.11, 0.23]} rotation={[0, 0, mad ? -0.45 : 0]}>
          <boxGeometry args={[0.09, 0.014, 0.012]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>

        <mesh
          position={[0, smile ? -0.09 : -0.08, 0.23]}
          scale={[smile ? 1.25 : 1, smile ? 1.5 : 0.55, 1]}
        >
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshStandardMaterial color="#d45858" />
        </mesh>
      </group>
    </group>
  )
}

export function Harry3D({ emotion, name, walking = false, size = 'lg' }: Harry3DProps): React.JSX.Element {
  const height = size === 'lg' ? 220 : 170
  const width = size === 'lg' ? 180 : 140

  return (
    <div
      className={`harry-3d harry-3d-${size}`}
      style={{ height, width }}
      role="img"
      aria-label={`${name} 3D Gryffindor wizard`}
    >
      <Canvas
        camera={{ position: [0, 1.15, 3.1], fov: 32 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        dpr={[1, 1.75]}
      >
        <hemisphereLight args={['#fff0dd', '#3a2010', 0.85]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.6} />
        <directionalLight position={[-2, 1.5, 1]} intensity={0.55} color="#ffc9a0" />
        <HarryModel emotion={emotion} walking={walking} />
      </Canvas>
    </div>
  )
}
