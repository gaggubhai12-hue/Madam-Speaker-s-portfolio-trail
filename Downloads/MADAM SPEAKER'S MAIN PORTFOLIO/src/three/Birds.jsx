import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Shader to simulate low-poly wing flapping in vertex shader
const BirdShader = {
  vertexShader: `
    uniform float uTime;
    uniform float uFlapSpeed;
    uniform float uPhase;
    
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vec3 pos = position;
      
      // Flap wings: displace Y coordinate based on wing distance from body (x)
      if (abs(pos.x) > 0.05) {
        float flap = sin(uTime * uFlapSpeed + uPhase) * abs(pos.x) * 0.42;
        pos.y += flap;
        // Introduce small wing tip bending backward on downstroke
        pos.z += flap * 0.15 * sign(pos.x);
      }
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      vNormal = normalMatrix * normal;
      vViewPosition = -mvPosition.xyz;
      
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      // Basic flat low-poly shading using simple light direction
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      
      // Directional light from environment sun position [40, 12, -50]
      vec3 lightDir = normalize(vec3(0.6, 0.25, -0.76)); 
      float diffuse = max(0.0, dot(normal, lightDir));
      
      // Warm light, cool ambient fill
      vec3 ambient = vec3(0.35, 0.42, 0.45) * uColor;
      vec3 lightColor = vec3(1.0, 0.94, 0.85);
      
      vec3 finalColor = ambient + uColor * diffuse * lightColor * 0.9;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
}

export default function Birds() {
  const birdRefs = useRef([])

  // Flock settings: Base positions (around Z = -35 to -50), flight radii, speeds
  const birdsData = useMemo(() => {
    return [
      { basePos: [2, 13, -38], radiusX: 22, radiusZ: 14, speed: 0.14, phase: 0.0, flapSpeed: 8.5, color: '#eef2f0' },
      { basePos: [-4, 15, -42], radiusX: 18, radiusZ: 12, speed: 0.16, phase: 0.9, flapSpeed: 10.5, color: '#dbe2df' },
      { basePos: [5, 12, -36], radiusX: 20, radiusZ: 13, speed: 0.13, phase: 1.8, flapSpeed: 7.8, color: '#f3f6f4' },
      { basePos: [-6, 14, -44], radiusX: 24, radiusZ: 15, speed: 0.11, phase: 2.6, flapSpeed: 9.0, color: '#d0d8d4' },
      { basePos: [7, 16, -40], radiusX: 16, radiusZ: 10, speed: 0.18, phase: 3.5, flapSpeed: 11.5, color: '#ffffff' },
      { basePos: [-1, 11, -34], radiusX: 26, radiusZ: 16, speed: 0.10, phase: 4.4, flapSpeed: 6.8, color: '#e5eae7' }
    ]
  }, [])

  // Create a reusable low-poly bird geometry
  const birdGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry()
    
    // Vertices: beak, tail, left wing tip, right wing tip, and back/crest
    const vertices = new Float32Array([
      0, 0, 0.4,       // 0: Beak (front)
      0, 0, -0.4,      // 1: Tail (back)
      -0.7, 0, 0,      // 2: Left wing tip
      0.7, 0, 0,       // 3: Right wing tip
      0, 0.08, 0,      // 4: Back crest/thickness
    ])
    
    // Connect vertices to make low-poly surfaces
    const indices = new Uint16Array([
      0, 2, 1,         // Left wing flat
      0, 1, 3,         // Right wing flat
      0, 4, 2,         // Front-left chest
      1, 2, 4,         // Back-left flank
      0, 3, 4,         // Front-right chest
      1, 4, 3          // Back-right flank
    ])
    
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    geom.setIndex(new THREE.BufferAttribute(indices, 1))
    geom.computeVertexNormals()
    return geom
  }, [])

  // Memoize materials to prevent recreation on every render
  const materials = useMemo(() => {
    return birdsData.map((bird) => {
      return new THREE.ShaderMaterial({
        vertexShader: BirdShader.vertexShader,
        fragmentShader: BirdShader.fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uFlapSpeed: { value: bird.flapSpeed },
          uPhase: { value: bird.phase * 2.5 },
          uColor: { value: new THREE.Color(bird.color) }
        },
        side: THREE.DoubleSide
      })
    })
  }, [birdsData])

  // Clean up materials when unmounting
  React.useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose())
      birdGeometry.dispose()
    }
  }, [materials, birdGeometry])

  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    
    birdsData.forEach((bird, i) => {
      const ref = birdRefs.current[i]
      if (!ref) return
      
      // Oval path equation (moving in the sky)
      const angle = time * bird.speed + bird.phase
      
      const x = bird.basePos[0] + Math.cos(angle) * bird.radiusX
      const z = bird.basePos[2] + Math.sin(angle) * bird.radiusZ
      const y = bird.basePos[1] + Math.sin(angle * 1.8) * 1.6
      
      ref.position.set(x, y, z)
      
      // Calculate travel vectors for rotation alignment (tangent)
      const dx = -Math.sin(angle) * bird.radiusX * bird.speed
      const dz = Math.cos(angle) * bird.radiusZ * bird.speed
      const dy = Math.cos(angle * 1.8) * 1.6 * 1.8 * bird.speed
      
      // Face the flight direction (Yaw)
      const yaw = Math.atan2(dx, dz)
      ref.rotation.y = yaw + Math.PI // offset to match front-facing model
      
      // Vertical tilt based on climbs/descents (Pitch)
      const pitch = dy / Math.sqrt(dx * dx + dz * dz + 0.001)
      ref.rotation.x = Math.max(-0.25, Math.min(0.25, pitch))
      
      // Bank / tilt wings into the turn (Roll)
      const roll = Math.sin(angle) * 0.16
      ref.rotation.z = roll

      // Update shader flap animation time
      materials[i].uniforms.uTime.value = time
    })
  })

  return (
    <group>
      {birdsData.map((bird, i) => (
        <mesh
          key={i}
          ref={(el) => (birdRefs.current[i] = el)}
          geometry={birdGeometry}
          material={materials[i]}
          castShadow
        />
      ))}
    </group>
  )
}
