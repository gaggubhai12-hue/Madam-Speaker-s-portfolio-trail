import React, { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Portal({
  position = [0, 0, 0],
  color = '#81e6d9',
  glowColor = '#319795',
  scale = [1, 1, 1],
  title = 'Project',
  onClick
}) {
  const crystalRef = useRef()
  const ringRef = useRef()
  const innerRef = useRef()
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const phase = useRef(Math.random() * 5)

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    const time = elapsed + phase.current

    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(time * 1.6) * 0.18
    }

    if (crystalRef.current) {
      crystalRef.current.rotation.y += hovered ? 0.03 : 0.01
      crystalRef.current.rotation.x = Math.sin(time * 0.4) * 0.15
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= hovered ? 0.05 : 0.015
      innerRef.current.rotation.z = Math.cos(time * 0.6) * 0.1
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= hovered ? 0.04 : 0.018
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(time * 0.7) * 0.1
    }
  })

  React.useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
  }, [hovered])

  const targetScale = hovered
    ? [scale[0] * 1.2, scale[1] * 1.2, scale[2] * 1.2]
    : scale

  return (
    <group
      ref={groupRef}
      position={[position[0], position[1], position[2]]}
      scale={targetScale}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); if (onClick) onClick() }}
    >
      {/* Outer Energy Torus Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.04, 8, 32]} />
        <meshStandardMaterial
          color={hovered ? '#ffd966' : color}
          emissive={hovered ? '#ffd966' : glowColor}
          emissiveIntensity={hovered ? 3 : 1.2}
          roughness={0.05}
          metalness={0.95}
        />
      </mesh>

      {/* Secondary inner ring slightly tilted */}
      <mesh rotation={[Math.PI / 3, 0, Math.PI / 4]}>
        <torusGeometry args={[0.9, 0.025, 6, 28]} />
        <meshStandardMaterial
          color={color}
          emissive={glowColor}
          emissiveIntensity={0.8}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Outer Glass Crystal Shell — Realistic Physical Material */}
      <mesh ref={crystalRef} castShadow>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshPhysicalMaterial
          color={hovered ? '#ffffff' : color}
          emissive={hovered ? '#ffd966' : glowColor}
          emissiveIntensity={hovered ? 1.5 : 0.4}
          roughness={0.05}
          metalness={0.1}
          transmission={0.85}        /* Glass transparency */
          thickness={1.5}            /* IOR-based refraction depth */
          ior={1.8}                  /* Index of refraction for quartz */
          reflectivity={0.9}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          transparent={true}
          opacity={0.85}
        />
      </mesh>

      {/* Inner solid core shard for depth */}
      <mesh ref={innerRef} castShadow scale={[0.45, 0.45, 0.45]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={hovered ? '#ffd966' : '#ffffff'}
          emissive={hovered ? '#ffd966' : color}
          emissiveIntensity={hovered ? 4 : 1.8}
          roughness={0.0}
          metalness={1.0}
        />
      </mesh>

      {/* Warm Glow Point Light from crystal core */}
      <pointLight
        color={hovered ? '#ffd966' : color}
        intensity={hovered ? 4 : 2}
        distance={8}
        decay={2}
        castShadow
      />
    </group>
  )
}
