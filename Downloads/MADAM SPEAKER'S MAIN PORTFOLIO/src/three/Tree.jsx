import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Tree({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  speed = 1.0,
  amplitude = 0.05,
  color = '#22543d', // Natural forest green
  delay = Math.random() * 10
}) {
  const treeRef = useRef()
  const foliageRef = useRef()

  // Generate slightly randomized offsets so trees don't sway perfectly in sync (looks artificial)
  const treeSpeed = useMemo(() => speed * (0.6 + Math.random() * 0.4), [speed])
  const swayAmp = useMemo(() => amplitude * (0.6 + Math.random() * 0.4), [amplitude])

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    const time = elapsed * treeSpeed + delay

    if (treeRef.current) {
      // Wind sway: bend the entire tree group from the base dynamically
      treeRef.current.rotation.z = Math.sin(time) * swayAmp
      treeRef.current.rotation.x = Math.cos(time * 0.7) * (swayAmp * 0.4)
    }

    if (foliageRef.current) {
      // Secondary sway: foliage group shifts slightly relative to trunk
      foliageRef.current.rotation.y = Math.sin(time * 0.8) * 0.04
      foliageRef.current.position.x = Math.sin(time * 1.1) * 0.03
    }
  })

  return (
    <group position={position} scale={scale} ref={treeRef}>
      {/* Trunk - Smooth cylindrical geometry */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.25, 3, 12]} />
        <meshStandardMaterial
          color="#3c2f2f" // Deep organic bark brown
          roughness={0.95}
          metalness={0.05}
          flatShading={false} // Smooth realistic rendering!
        />
      </mesh>

      {/* Realistic Foliage - Dense cluster of smooth spheres */}
      <group ref={foliageRef} position={[0, 3, 0]}>
        
        {/* Main central foliage cluster */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[1.3, 16, 16]} />
          <meshStandardMaterial
            color={color}
            roughness={0.7}
            metalness={0.05}
            flatShading={false}
          />
        </mesh>

        {/* Lower right offset cluster */}
        <mesh position={[0.5, 0.4, -0.3]} castShadow receiveShadow>
          <sphereGeometry args={[0.9, 12, 12]} />
          <meshStandardMaterial
            color={color}
            roughness={0.7}
            metalness={0.05}
            flatShading={false}
          />
        </mesh>

        {/* Mid left offset cluster */}
        <mesh position={[-0.6, 0.3, 0.4]} castShadow receiveShadow>
          <sphereGeometry args={[0.95, 12, 12]} />
          <meshStandardMaterial
            color={color}
            roughness={0.7}
            metalness={0.05}
            flatShading={false}
          />
        </mesh>

        {/* Upper central crowning cluster */}
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.85, 12, 12]} />
          <meshStandardMaterial
            color={color}
            roughness={0.65}
            metalness={0.05}
            flatShading={false}
          />
        </mesh>
      </group>
    </group>
  )
}
