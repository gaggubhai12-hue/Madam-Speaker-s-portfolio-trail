import React, { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useWeatherContext } from '../WeatherContext';

// Simple Boat component: hull + mast + sail
export default function Boat({ position = [0, -5.1, -70] }) {
  const { time } = useWeatherContext();
  const isNight = time?.phase === 'night' || time?.phase === 'dusk' || time?.phase === 'dawn' || time?.phase === 'sunset';

  // Material with optional emissive glow at night
  const hullMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#2d6b5a',
      roughness: 0.6,
      metalness: 0.1,
    });
    if (isNight) {
      mat.emissive = new THREE.Color('#ffffff');
      mat.emissiveIntensity = 0.4;
    }
    return mat;
  }, [isNight]);

  const mastMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#555555',
      roughness: 0.8,
    });
    return mat;
  }, []);

  const sailMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#eaeaea',
      side: THREE.DoubleSide,
    });
    return mat;
  }, []);

  return (
    <group position={position}>
      {/* Hull */}
      <mesh material={hullMaterial} castShadow receiveShadow>
        <boxGeometry args={[8, 0.6, 2]} />
      </mesh>
      {/* Mast */}
      <mesh material={mastMaterial} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 6, 8]} />
        <mesh position={[0, 3.3, 0]} />
      </mesh>
      {/* Sail */}
      <mesh material={sailMaterial} rotation={[0, 0, Math.PI / 2]}>
        <planeGeometry args={[5, 4]} />
        <mesh position={[0, 3, 1.2]} />
      </mesh>
    </group>
  );
}
