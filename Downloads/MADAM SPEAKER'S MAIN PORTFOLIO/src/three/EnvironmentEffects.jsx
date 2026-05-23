import React, { useRef } from 'react'
import { Sky, Environment, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWeatherContext } from '../WeatherContext'

// Live references for smooth light interpolation
function useColorRef(hex) {
  return useRef(new THREE.Color(hex))
}

export default function EnvironmentEffects() {
  const ctx = useWeatherContext()

  // Sky state refs — lerped every frame for buttery-smooth transitions
  const skyRef           = useRef()
  const ambientRef       = useRef()
  const sunRef           = useRef()
  const fillRef          = useRef()
  const hemiRef          = useRef()
  const fogRef           = useRef()

  // Current interpolated values
  const curSunPos        = useRef(new THREE.Vector3(40, 20, -50))
  const curAmbientColor  = useColorRef('#c5ddd0')
  const curSunColor      = useColorRef('#ffe4a0')
  const curFillColor     = useColorRef('#8ec5d0')
  const curHemiSky       = useColorRef('#a3cfbb')
  const curHemiGround    = useColorRef('#0a1410')
  const curFogColor      = useColorRef('#0c1f17')
  const curTurbidity     = useRef(4)
  const curRayleigh      = useRef(1.5)
  const curMieCoeff      = useRef(0.003)
  const curAmbientInt    = useRef(0.35)
  const curSunInt        = useRef(2.5)
  const curHemiInt       = useRef(0.45)
  const curFogNear       = useRef(12)
  const curFogFar        = useRef(58)

  // Firefly visibility — hide at dawn/sunrise/day (more daytime visibility)
  const fireflyOpacity   = useRef(0.55);
  const starOpacity      = useRef(0);

  useFrame(() => {
    const sp = ctx?.skyParams
    if (!sp) return

    const L = 0.008 // lerp factor — slow & smooth

    // Sun position
    const tgt = new THREE.Vector3(...sp.sunPosition)
    curSunPos.current.lerp(tgt, L)

    // Colors
    curAmbientColor.current.lerp(new THREE.Color(sp.ambientColor), L)
    curSunColor.current.lerp(new THREE.Color(sp.sunColor), L)
    curFillColor.current.lerp(new THREE.Color(sp.fillColor), L)
    curHemiSky.current.lerp(new THREE.Color(sp.hemiSky), L)
    curHemiGround.current.lerp(new THREE.Color(sp.hemiGround), L)
    curFogColor.current.lerp(new THREE.Color(sp.fogColor), L)

    // Scalar values
    curTurbidity.current   += (sp.turbidity        - curTurbidity.current)   * L
    curRayleigh.current    += (sp.rayleigh          - curRayleigh.current)    * L
    curMieCoeff.current    += (sp.mieCoefficient    - curMieCoeff.current)    * L
    curAmbientInt.current  += (sp.ambientIntensity  - curAmbientInt.current)  * L
    curSunInt.current      += (sp.sunIntensity      - curSunInt.current)      * L
    curHemiInt.current     += (sp.hemiIntensity     - curHemiInt.current)     * L
    curFogNear.current     += (sp.fogNear           - curFogNear.current)     * L
    curFogFar.current      += (sp.fogFar            - curFogFar.current)      * L

    // Fireflies fade based on sky brightness
    const brightness = ctx?.time?.skyBrightness ?? 1
    const targetFF   = brightness < 0.3 ? 0.65 : brightness < 0.6 ? 0.3 : 0.05;
    // Stars appear strongly at night (low brightness)
    const targetStar = brightness < 0.2 ? 1 : 0;
    starOpacity.current += (targetStar - starOpacity.current) * 0.01;
    fireflyOpacity.current += (targetFF - fireflyOpacity.current) * 0.005

    // Apply to Three.js objects directly (skip React reconciliation)
    if (ambientRef.current) {
      ambientRef.current.color.copy(curAmbientColor.current)
      ambientRef.current.intensity = curAmbientInt.current
    }
    if (sunRef.current) {
      sunRef.current.position.copy(curSunPos.current)
      sunRef.current.color.copy(curSunColor.current)
      sunRef.current.intensity = curSunInt.current
    }
    if (fillRef.current) {
      fillRef.current.color.copy(curFillColor.current)
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(curHemiSky.current)
      hemiRef.current.groundColor.copy(curHemiGround.current)
      hemiRef.current.intensity = curHemiInt.current
    }
    if (fogRef.current) {
      fogRef.current.color.copy(curFogColor.current)
      fogRef.current.near = curFogNear.current
      fogRef.current.far  = curFogFar.current
    }
    if (skyRef.current) {
      const mat = skyRef.current.material
      if (mat?.uniforms) {
        mat.uniforms.turbidity.value    = curTurbidity.current
        mat.uniforms.rayleigh.value     = curRayleigh.current
        mat.uniforms.mieCoefficient.value = curMieCoeff.current
        const sunDir = curSunPos.current.clone().normalize()
        mat.uniforms.sunPosition.value.copy(sunDir)
      }
    }
  })

  // Use stable fallback params if context isn't ready yet
  const sp = ctx?.skyParams ?? {
    sunPosition: [40, 20, -50],
    turbidity: 4, rayleigh: 1.5, mieCoefficient: 0.003, mieDirectionalG: 0.85,
    ambientColor: '#c5ddd0', ambientIntensity: 0.35,
    sunColor: '#ffe4a0', sunIntensity: 2.5,
    fillColor: '#8ec5d0',
    hemiSky: '#a3cfbb', hemiGround: '#0a1410', hemiIntensity: 0.45,
    fogColor: '#0c1f17', fogNear: 12, fogFar: 58,
  }

  return (
    <>
      {/* 1. Physically-based sky — props set initially; mutations via useFrame */}
      <Sky
        ref={skyRef}
        distance={450000}
        sunPosition={sp.sunPosition}
        inclination={0.52}
        azimuth={0.2}
        mieCoefficient={sp.mieCoefficient}
        mieDirectionalG={0.86}
        rayleigh={sp.rayleigh}
        turbidity={sp.turbidity}
      />

      {/* 2. IBL forest reflection map */}
      <Environment preset="forest" />

      {/* 3. Reactive volumetric fog */}
      <fog
        ref={fogRef}
        attach="fog"
        args={[sp.fogColor, sp.fogNear, sp.fogFar]}
      />

      {/* 4. Ambient fill light */}
      <ambientLight
        ref={ambientRef}
        intensity={sp.ambientIntensity}
        color={sp.ambientColor}
      />

      {/* 5. Primary sun directional light with shadows */}
      <directionalLight
        ref={sunRef}
        position={sp.sunPosition}
        intensity={sp.sunIntensity}
        color={sp.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0002}
      />

      {/* 6. Cool sky-dome fill light */}
      <directionalLight
        ref={fillRef}
        position={[-20, 18, 15]}
        intensity={0.6}
        color={sp.fillColor}
      />

      {/* 7. Hemisphere light — sky / ground bounce */}
      <hemisphereLight
        ref={hemiRef}
        args={[sp.hemiSky, sp.hemiGround, sp.hemiIntensity]}
      />

      {/* 8. Fireflies — fade out during the day, glow at night */}
      <Sparkles
        count={90}
        scale={[45, 18, 55]}
        position={[0, 5, -15]}
        size={2.2}
        speed={0.3}
        color="#ffe899"
        opacity={fireflyOpacity.current}
      />
      <Sparkles
        count={40}
        scale={[30, 10, 40]}
        position={[0, 2, -10]}
        size={1.5}
        speed={0.2}
        color="#a3f7bf"
        opacity={fireflyOpacity.current * 0.6}
      />
      {/* Night stars */}
      <Sparkles
        count={200}
        scale={[80, 40, 80]}
        position={[0, 15, -30]}
        size={0.7}
        speed={0}
        color="#ffffff"
        opacity={starOpacity.current}
      />
    </>
  )
}
