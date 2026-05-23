import React, { useRef, useMemo } from 'react'
import Boat from './Boat'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Custom Shader for realistic animated water with caustics and refraction
const RiverShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#2d6b5a') },
    uDeepColor: { value: new THREE.Color('#0f2018') },
    uSunColor: { value: new THREE.Color('#ffe4a0') },
    uSunDirection: { value: new THREE.Vector3(40, 12, -50).normalize() }
  },
  vertexShader: `
    uniform float uTime;
    varying vec3 vWorldPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying float vDepth;
    
    // Improved Perlin-like noise
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                 mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
    }
    
    void main() {
      vUv = uv;
      vNormal = normal;
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      
      // Realistic river wave mechanics - flowing downstream
      float flowWave = sin(worldPos.z * 0.12 - uTime * 2.0) * 0.12;
      float perpWave = sin(worldPos.x * 0.25 + uTime * 1.4) * 0.08;
      float turbulence = noise(worldPos.xz * 2.0 + uTime * 0.8) * 0.06;
      float detail = noise(worldPos.xz * 5.0 + uTime * 1.2) * 0.03;
      
      worldPos.y += flowWave + perpWave + turbulence + detail;
      vWorldPosition = worldPos.xyz;
      vDepth = position.y;
      
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform vec3 uDeepColor;
    uniform vec3 uSunColor;
    uniform vec3 uSunDirection;
    
    varying vec3 vWorldPosition;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying float vDepth;
    
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                 mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
    }
    
    // Caustics - animated light patterns at water bottom
    float caustics(vec2 uv, float time) {
      float c = abs(sin(uv.x * 3.0 + time) * sin(uv.y * 2.5 + time * 0.7));
      return pow(c, 2.0) * 0.8;
    }
    
    void main() {
      // Complex normal map from multi-scale noise
      vec3 normal = vec3(0.0, 1.0, 0.0);
      
      float n1 = noise(vWorldPosition.xz * 3.0 + uTime * 1.4);
      float n2 = noise(vWorldPosition.xz * 6.0 - uTime * 1.8);
      float n3 = noise(vWorldPosition.xz * 12.0 + uTime * 2.2);
      float n4 = noise(vWorldPosition.xz * 0.8 + uTime * 0.5);
      
      normal.x += (n1 - 0.5) * 0.15 + (n3 - 0.5) * 0.08;
      normal.z += (n2 - 0.5) * 0.15 + (n4 - 0.5) * 0.06;
      normal = normalize(normal);
      
      // View and reflection
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      float fresnel = pow(1.0 - max(0.0, dot(viewDir, normal)), 3.5);
      
      // Strong sun specular
      vec3 halfDir = normalize(uSunDirection + viewDir);
      float spec = pow(max(0.0, dot(normal, halfDir)), 128.0) * 2.5;
      
      // Animated foam/whitecaps based on wave height
      float foamNoise = noise(vWorldPosition.xz * 2.2 - uTime * 0.7);
      float foamFlow = noise(vWorldPosition.xz * 1.5 + uTime * 1.5);
      float foam = smoothstep(0.65, 0.9, foamNoise + foamFlow * 0.3) * 0.25;
      
      // Water depth simulation
      float depthVariation = 0.6 + 0.3 * sin(vWorldPosition.x * 0.06 + uTime * 0.15);
      vec3 waterBase = mix(uDeepColor, uColor, depthVariation);
      
      // Sky reflection (more prominent at shallow angles)
      vec3 skyColor = vec3(0.55, 0.75, 0.92);
      vec3 baseColor = mix(waterBase, skyColor, fresnel * 0.7);
      
      // Caustic lighting from below (adds realism)
      float causticsPattern = caustics(vWorldPosition.xz * 0.15, uTime);
      vec3 causticsLight = vec3(0.3, 0.5, 0.7) * causticsPattern * 0.3;
      
      // Combine all effects
      vec3 finalColor = baseColor + causticsLight;
      finalColor += uSunColor * spec * 1.5;
      finalColor += vec3(0.95, 0.98, 1.0) * foam;
      
      // Subtle color shift based on viewing angle (refraction hint)
      finalColor += mix(vec3(0.0), vec3(0.1, 0.2, 0.3), fresnel * 0.3);
      
      gl_FragColor = vec4(finalColor, 0.92);
    }
  `
}

export default function River() {
  const materialRef = useRef()

  // Keep uniforms updated with elapsed time
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime()
    }
  })

  const uniforms = useMemo(() => THREE.UniformsUtils.clone(RiverShader.uniforms), [])

  return (
    <group>
      {/* River mesh */}
      <mesh
        position={[0, -5.2, -65]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        castShadow
      >
        <planeGeometry args={[220, 50, 256, 64]} />
        <shaderMaterial
          ref={materialRef}
          fragmentShader={RiverShader.fragmentShader}
          vertexShader={RiverShader.vertexShader}
          uniforms={uniforms}
          transparent={true}
          depthWrite={true}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Four boats positioned near the shore */}
      <Boat position={[-80, -5.1, -70]} />
      <Boat position={[-30, -5.1, -70]} />
      <Boat position={[30, -5.1, -70]} />
      <Boat position={[80, -5.1, -70]} />
    </group>
  )
}
