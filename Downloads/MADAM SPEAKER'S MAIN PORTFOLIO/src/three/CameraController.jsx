import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraController() {
  // Define a 3D path for the camera to fly along
  const cameraPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.5, 18),      // Milestone 1: Hero entry point
      new THREE.Vector3(-3, 3.8, 10),     // Transition
      new THREE.Vector3(-8, 2.8, 1),      // Milestone 2: About Me Island
      new THREE.Vector3(-2, 3.8, -8),     // Transition
      new THREE.Vector3(6, 4.0, -18),     // Milestone 3: Projects Island
      new THREE.Vector3(2, 3.2, -28),     // Transition
      new THREE.Vector3(0, 2.2, -38)      // Milestone 4: Contact sunset clearing
    ])
  }, [])

  // Define a 3D path for where the camera is looking
  const targetPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.0, 0),       // Look at: Floating elegant Hero text
      new THREE.Vector3(-5, 2.2, -2),     // Transition look
      new THREE.Vector3(-12, 1.8, -5),    // Look at: About Me Dream Lantern
      new THREE.Vector3(4, 2.0, -12),     // Transition look
      new THREE.Vector3(12, 1.8, -25),    // Look at: Project Crystal Portals
      new THREE.Vector3(0, 1.5, -32),     // Transition look
      new THREE.Vector3(0, 1.0, -48)      // Look at: Sunset campfire / Contact Form
    ])
  }, [])

  // Ref to track the current lookAt point so we can smoothly interpolate (lerp) it
  const currentLookAt = useRef(new THREE.Vector3(0, 2.0, 0))
  // Ref to smoothly interpolate the scroll progress
  const smoothProgress = useRef(0)

  useFrame((state) => {
    const total = document.documentElement.scrollHeight - window.innerHeight
    const targetProgress = total > 0 ? Math.max(0, Math.min(1, window.scrollY / total)) : 0
    
    // Smoothly interpolate the progress value to create inertia/fluid transition
    smoothProgress.current = THREE.MathUtils.lerp(smoothProgress.current, targetProgress, 0.05)
    const progress = smoothProgress.current
    
    // 1. Get the target camera position along the curve
    const targetPos = cameraPath.getPointAt(progress)
    // Smoothly interpolate current camera position to target position
    state.camera.position.lerp(targetPos, 0.08)

    // 2. Get the target look-at vector along the curve
    const targetLook = targetPath.getPointAt(progress)
    // Smoothly interpolate current look-at vector to target vector
    currentLookAt.current.lerp(targetLook, 0.08)
    
    // 3. Make the camera face the interpolated target
    state.camera.lookAt(currentLookAt.current)
  })

  return null // This component only controls the camera and doesn't render any mesh itself
}
