import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Standard heightmap function shared by Hills and Grass for perfect snap-alignment
export function getTerrainHeight(x, z) {
  // Multi-octave noise for natural-looking terrain
  let y = Math.sin(x * 0.06) * Math.cos(z * 0.06) * 4.0
  y += Math.sin(x * 0.025 + 1.2) * Math.sin(z * 0.025 + 0.8) * 6.5
  y += Math.cos(x * 0.12 + 0.5) * Math.sin(z * 0.1) * 1.2 // Medium bumps
  y += Math.sin(x * 0.22) * Math.cos(z * 0.18) * 0.4       // Fine detail ripples
  
  // Flatten the central scroll/camera corridor so grass/mountains don't block path
  const distFromPath = Math.abs(x)
  if (distFromPath < 6) {
    y *= (distFromPath / 6)
  }
  
  let height = y - 5.0 // Translate down matching the landscape anchor
  
  // Carve a winding river channel in the background around z = -65
  const riverZ = -65.0 + 6.0 * Math.sin(x * 0.08)
  const distToRiver = Math.abs(z - riverZ)
  const riverWidth = 7.0
  if (distToRiver < riverWidth) {
    const carveFactor = Math.cos((distToRiver / riverWidth) * Math.PI / 2.0)
    const riverbedHeight = -6.8
    height = height + (riverbedHeight - height) * carveFactor
  }
  
  return height
}

export default function Hills() {
  const grassRef = useRef()
  const grassCount = 800

  // 1. Procedural Smooth Landscape Geometry — Higher resolution for realism
  const terrainGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(180, 180, 128, 128)
    const position = geometry.attributes.position
    
    // Create color attribute for vertex coloring (natural terrain variation)
    const colors = new Float32Array(position.count * 3)
    const color = new THREE.Color()
    
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const y = position.getY(i)
      const worldZ = -y - 10
      const height = getTerrainHeight(x, worldZ)
      position.setZ(i, height)
      
      // Vertex coloring: higher terrain = slightly lighter, lower = darker
      const normalizedHeight = (height + 10) / 15 // Normalize roughly to 0-1
      const baseHue = 0.38 // Green hue
      const saturation = 0.55 + normalizedHeight * 0.15
      const lightness = 0.08 + normalizedHeight * 0.06
      color.setHSL(baseHue, saturation, lightness)
      
      // Paint riverbed area with dark slate blue color
      const riverZ = -65.0 + 6.0 * Math.sin(x * 0.08)
      const distToRiver = Math.abs(worldZ - riverZ)
      const riverWidth = 7.0
      if (distToRiver < riverWidth) {
        const carveFactor = Math.cos((distToRiver / riverWidth) * Math.PI / 2.0)
        const riverbedColor = new THREE.Color('#0b1a29')
        color.lerp(riverbedColor, carveFactor * 0.85)
      }
      
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return geometry
  }, [])

  // 2. Spawn 800 Grass Blade Instances snap-aligned to Hills
  const grassData = useMemo(() => {
    const data = []
    
    for (let i = 0; i < grassCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 30 + 4
      const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 18
      const z = Math.sin(angle) * radius - 15 - Math.random() * 18

      // Exclude the camera travel path corridor
      if (Math.abs(x) < 3.5) continue

      // Exclude river channel area
      const riverZ = -65.0 + 6.0 * Math.sin(x * 0.08)
      if (Math.abs(z - riverZ) < 6.0) continue

      const y = getTerrainHeight(x, z)
      
      const scale = 0.4 + Math.random() * 0.8
      const rotY = Math.random() * Math.PI
      const speed = 1.0 + Math.random() * 0.8
      const phase = Math.random() * Math.PI * 2

      data.push({
        position: [x, y, z],
        rotationY: rotY,
        scale: scale,
        speed: speed,
        phase: phase
      })
    }
    return data
  }, [grassCount])

  // Instantiate the initial matrix positions
  const grassGeometry = useMemo(() => {
    // Narrow tapered double-sided plane representing organic blade of grass
    const geom = new THREE.PlaneGeometry(0.1, 0.9, 1, 4)
    // Taper the plane geometry towards the top tip
    const pos = geom.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const yPos = pos.getY(i)
      if (yPos > 0.2) {
        pos.setX(i, pos.getX(i) * (0.3 - yPos * 0.3)) // Gradually narrow to a sharp tip
      }
    }
    geom.computeVertexNormals()
    return geom
  }, [])

  // 3. Dynamic Sway Animation Loop (Wind Waves)
  useFrame((state) => {
    if (!grassRef.current) return
    
    const elapsed = state.clock.getElapsedTime()
    const dummy = new THREE.Object3D()

    grassData.forEach((g, i) => {
      // Wave equation combining elapsed time, grass specific speeds and spatial wind wave
      const windSway = Math.sin(elapsed * g.speed + g.phase + g.position[0] * 0.1) * 0.14
      
      dummy.position.set(g.position[0], g.position[1], g.position[2])
      dummy.rotation.set(windSway, g.rotationY, windSway * 0.3)
      dummy.scale.set(g.scale, g.scale, g.scale)
      dummy.updateMatrix()
      
      grassRef.current.setMatrixAt(i, dummy.matrix)
    })
    
    grassRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      {/* 1. High-Fidelity Smooth Hills Mesh with vertex coloring */}
      <mesh
        geometry={terrainGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -10]}
        receiveShadow
      >
        <meshStandardMaterial
          vertexColors={true}
          roughness={0.92}
          metalness={0.02}
          flatShading={false}
        />
      </mesh>

      {/* 2. Instanced Swaying Meadow Grass */}
      <instancedMesh
        ref={grassRef}
        args={[grassGeometry, null, grassData.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#2d8265"
          roughness={0.7}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  )
}
