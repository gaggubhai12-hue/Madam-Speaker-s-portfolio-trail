import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Create a custom leaf-shaped geometry (flat, organic teardrop)
function createLeafGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.5)
  shape.quadraticCurveTo(0.35, -0.15, 0.25, 0.25)
  shape.quadraticCurveTo(0.1, 0.5, 0, 0.55)
  shape.quadraticCurveTo(-0.1, 0.5, -0.25, 0.25)
  shape.quadraticCurveTo(-0.35, -0.15, 0, -0.5)

  const geom = new THREE.ShapeGeometry(shape, 6)
  geom.computeVertexNormals()
  return geom
}

export default function Leaves({ count = 40 }) {
  const leavesRef = useRef([])
  const leafGeometry = useMemo(() => createLeafGeometry(), [])

  // Initialize random particle properties once
  const leafParticles = useMemo(() => {
    const particles = []
    for (let i = 0; i < count; i++) {
      particles.push({
        position: [
          (Math.random() - 0.5) * 45, // Scattered width
          Math.random() * 25 + 5,      // Starting height
          (Math.random() - 0.5) * 45  // Scattered depth
        ],
        scale: Math.random() * 0.25 + 0.12,
        speedY: Math.random() * 0.025 + 0.01,
        speedRot: Math.random() * 0.015 + 0.004,
        driftX: Math.random() * 0.5 + 0.2,
        driftZ: Math.random() * 0.5 + 0.2,
        wobbleSpeed: Math.random() * 2 + 1,
        wobbleAmp: Math.random() * 0.3 + 0.1,
        color: ['#48bb78', '#68d391', '#81e6d9', '#a3f7bf', '#38a169', '#2d8265'][
          Math.floor(Math.random() * 6)
        ]
      })
    }
    return particles
  }, [count])

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    
    leavesRef.current.forEach((mesh, i) => {
      if (!mesh) return
      
      const p = leafParticles[i]
      
      // Fall downwards gently
      mesh.position.y -= p.speedY
      
      // Sway gently in X and Z axes to simulate wind gusts
      mesh.position.x += Math.sin(elapsed * p.driftX + i) * 0.01
      mesh.position.z += Math.cos(elapsed * p.driftZ + i) * 0.01
      
      // Realistic tumbling rotation — leaves flutter and spin on all axes
      mesh.rotation.x = Math.sin(elapsed * p.wobbleSpeed + i * 0.7) * p.wobbleAmp
      mesh.rotation.y += p.speedRot
      mesh.rotation.z = Math.cos(elapsed * p.wobbleSpeed * 0.7 + i) * p.wobbleAmp * 0.6
      
      // Reset leaf when it drops below floor level
      if (mesh.position.y < -4) {
        mesh.position.y = Math.random() * 10 + 20
        mesh.position.x = (Math.random() - 0.5) * 40
        mesh.position.z = (Math.random() - 0.5) * 40
      }
    })
  })

  return (
    <group>
      {leafParticles.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => (leavesRef.current[i] = el)}
          position={p.position}
          scale={[p.scale, p.scale, p.scale]}
          castShadow
        >
          <primitive object={leafGeometry.clone()} attach="geometry" />
          <meshStandardMaterial
            color={p.color}
            roughness={0.65}
            metalness={0.0}
            side={THREE.DoubleSide}
            flatShading={false}
          />
        </mesh>
      ))}
    </group>
  )
}
