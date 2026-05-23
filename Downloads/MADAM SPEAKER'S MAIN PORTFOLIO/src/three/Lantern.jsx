import React, { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Lantern({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  lightColor = '#ffe79a',
  glowColor = '#ffd966',
  floatSpeed = 1.5,
  floatAmp = 0.25,
  onClick
}) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  
  // Phase offset so multiple lanterns don't bob in sync
  const phase = useRef(Math.random() * 10)

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    if (groupRef.current) {
      // Bob up and down gently
      groupRef.current.position.y = position[1] + Math.sin(elapsed * floatSpeed + phase.current) * floatAmp
      // Spin very slowly
      groupRef.current.rotation.y = elapsed * 0.2 + phase.current
    }
  })

  // Adjust cursor style on hover
  React.useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
  }, [hovered])

  return (
    <group
      ref={groupRef}
      position={[position[0], position[1], position[2]]}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(e) => {
        setHovered(false)
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (onClick) onClick()
      }}
    >
      {/* Lantern Cap (Cone) */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <coneGeometry args={[0.45, 0.3, 5]} />
        <meshStandardMaterial
          color="#0f261c" // Dark green cap
          roughness={0.8}
          flatShading={true}
        />
      </mesh>

      {/* Glowing Core - Emissive cylinder */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.7, 5]} />
        <meshStandardMaterial
          color={hovered ? '#ffffff' : glowColor}
          emissive={glowColor}
          emissiveIntensity={hovered ? 3.0 : 1.5}
          roughness={0.2}
          flatShading={true}
        />
      </mesh>

      {/* Outer wooden supports - 5 delicate struts */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * Math.PI * 2) / 5
        const radius = 0.33
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * radius, 0.2, Math.cos(angle) * radius]}
            rotation={[0, -angle, 0]}
            castShadow
          >
            <boxGeometry args={[0.04, 0.75, 0.04]} />
            <meshStandardMaterial
              color="#5c4033" // Warm dark brown support struts
              roughness={0.9}
            />
          </mesh>
        )
      })}

      {/* Bottom Cap */}
      <mesh position={[0, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.08, 5]} />
        <meshStandardMaterial
          color="#0f261c"
          roughness={0.8}
          flatShading={true}
        />
      </mesh>

      {/* Actual Point Light Source to cast real colors on environment */}
      <pointLight
        color={lightColor}
        intensity={hovered ? 2.5 : 1.5}
        distance={8}
        decay={1.8}
        castShadow
      />
    </group>
  )
}
