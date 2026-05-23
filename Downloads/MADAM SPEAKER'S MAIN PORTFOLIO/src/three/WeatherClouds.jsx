import React, { useRef } from 'react'
import { Cloud } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWeatherContext } from '../WeatherContext'

// Fixed cloud positions — spread across the background sky
const CLOUD_CONFIGS = [
  { position: [-22, 16, -50], width: 14, depth: 1.5, segments: 22 },
  { position: [ 22, 14, -54], width: 13, depth: 1.5, segments: 20 },
  { position: [  0, 21, -64], width: 18, depth: 2.0, segments: 24 },
  { position: [-14, 18, -58], width: 11, depth: 1.2, segments: 18 },
  { position: [ 16, 13, -46], width: 12, depth: 1.3, segments: 18 },
]

// Individual cloud wrapper — handles smooth color + opacity lerping
function AnimatedCloud({ position, width, depth, segments, targetColor, targetOpacity }) {
  const cloudRef  = useRef()
  const colorRef  = useRef(new THREE.Color(targetColor))
  const opacityRef = useRef(targetOpacity)

  useFrame(() => {
    if (!cloudRef.current) return

    // Smoothly lerp color and opacity toward target values
    colorRef.current.lerp(new THREE.Color(targetColor), 0.005)
    opacityRef.current += (targetOpacity - opacityRef.current) * 0.005

    // Apply to all cloud mesh children
    cloudRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.color?.copy(colorRef.current)
        if (child.material.opacity !== undefined) {
          child.material.opacity = opacityRef.current
        }
      }
    })
  })

  return (
    <group ref={cloudRef}>
      <Cloud
        position={position}
        opacity={targetOpacity}
        speed={0.08}
        width={width}
        depth={depth}
        segments={segments}
        color={targetColor}
      />
    </group>
  )
}

export default function WeatherClouds() {
  const ctx = useWeatherContext()
  if (!ctx) return null

  const { cloudParams } = ctx
  const { color, opacity, count } = cloudParams

  // Only render the number of clouds needed for current weather
  const visibleClouds = CLOUD_CONFIGS.slice(0, count)

  return (
    <group>
      {visibleClouds.map((cfg, i) => (
        <AnimatedCloud
          key={i}
          position={cfg.position}
          width={cfg.width}
          depth={cfg.depth}
          segments={cfg.segments}
          targetColor={color}
          targetOpacity={opacity}
        />
      ))}
    </group>
  )
}
