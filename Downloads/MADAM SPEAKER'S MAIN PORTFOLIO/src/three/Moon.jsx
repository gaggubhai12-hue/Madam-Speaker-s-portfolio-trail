import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWeatherContext } from '../WeatherContext'

export default function Moon() {
  const ctx = useWeatherContext()
  const moonRef = useRef()
  const glowRef = useRef()
  const moonPos = useRef(new THREE.Vector3(0, 20, -50))
  const moonOpacity = useRef(0)
  const materialRef = useRef()

  const uniforms = useMemo(() => ({
    uGlowColor: { value: new THREE.Color('#ffffff') },
    uIntensity: { value: 1.0 }
  }), [])

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform vec3 uGlowColor;
    uniform float uIntensity;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
      float noise = sin(vPosition.x * 8.0) * cos(vPosition.y * 8.0) * 0.1;
      vec3 viewDir = normalize(cameraPosition - vPosition);
      float fresnel = pow(1.0 - dot(vNormal, viewDir), 2.0);
      vec3 moonColor = mix(vec3(0.95, 0.93, 0.90), uGlowColor, 0.3);
      vec3 color = moonColor * (0.9 + noise * 0.1);
      color += uGlowColor * fresnel * uIntensity * 0.5;
      gl_FragColor = vec4(color, 1.0);
    }
  `

  useFrame((state) => {
    if (!ctx?.time) return

    const phase = ctx.time.phase
    const isNight = phase === 'night'
    const isDusk = phase === 'dusk'
    const isDawn = phase === 'dawn'
    const targetOpacity = isNight ? 1.0 : isDusk || isDawn ? 0.6 : 0

    moonOpacity.current += (targetOpacity - moonOpacity.current) * 0.01

    if (ctx.skyParams?.sunPosition) {
      const sunPos = new THREE.Vector3(...ctx.skyParams.sunPosition)
      moonPos.current.copy(sunPos).multiplyScalar(-1).normalize().multiplyScalar(60)
    }

    if (moonRef.current) {
      moonRef.current.position.copy(moonPos.current)
    }

    if (materialRef.current) {
      materialRef.current.uniforms.uIntensity.value = moonOpacity.current
    }

    if (glowRef.current) {
      glowRef.current.position.copy(moonPos.current)
      glowRef.current.material.opacity = moonOpacity.current * 0.3
    }
  })

  return (
    <>
      <mesh ref={moonRef} position={[0, 20, -50]} castShadow>
        <sphereGeometry args={[2.8, 64, 64]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent={true}
        />
      </mesh>
      <mesh ref={glowRef} position={[0, 20, -50]}>
        <sphereGeometry args={[3.2, 32, 32]} />
        <meshBasicMaterial
          color="#d0d8e8"
          transparent={true}
          opacity={0}
        />
      </mesh>
    </>
  )
}
