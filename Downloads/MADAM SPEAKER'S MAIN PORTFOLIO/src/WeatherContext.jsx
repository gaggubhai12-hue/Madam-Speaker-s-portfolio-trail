import React, { createContext, useContext, useMemo } from 'react'
import useWeather from './hooks/useWeather'
import useTimeOfDay from './hooks/useTimeOfDay'

export const WeatherContext = createContext(null)
export const useWeatherContext = () => useContext(WeatherContext)

// ── Sky parameter presets per phase ──────────────────────────────────────────
// sunPosition: [x, y, z] in Three.js world space — controls physical sky shader
// turbidity: atmospheric haze thickness (low=clear blue, high=milky/stormy)
// rayleigh: sky blue depth (low=night/clear, high=sunset/haze)
// mieCoefficient: sun scattering halo (higher=thicker aureole)
const SKY_PRESETS = {
  night: {
    sunPosition:    [0, -5, -40],
    turbidity:      0.3,
    rayleigh:       0.1,
    mieCoefficient: 0.001,
    mieDirectionalG: 0.7,
    fogColor:       '#04070f',
    fogNear:        6,
    fogFar:         35,
    ambientColor:   '#0e1a2e',
    ambientIntensity: 0.12,
    sunColor:       '#1a2535',
    sunIntensity:   0,
    fillColor:      '#060c18',
    hemiSky:        '#0a1020',
    hemiGround:     '#050a08',
    hemiIntensity:  0.1,
  },
  dawn: {
    sunPosition:    [5, 1, -40],
    turbidity:      5,
    rayleigh:       2.8,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.88,
    fogColor:       '#1a0e22',
    fogNear:        9,
    fogFar:         48,
    ambientColor:   '#b06838',
    ambientIntensity: 0.28,
    sunColor:       '#ff7733',
    sunIntensity:   0.6,
    fillColor:      '#c08060',
    hemiSky:        '#c06020',
    hemiGround:     '#100a05',
    hemiIntensity:  0.22,
  },
  sunrise: {
    sunPosition:    [20, 4, -45],
    turbidity:      6,
    rayleigh:       2.5,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.9,
    fogColor:       '#1c1428',
    fogNear:        10,
    fogFar:         50,
    ambientColor:   '#e08848',
    ambientIntensity: 0.36,
    sunColor:       '#ffaa44',
    sunIntensity:   1.2,
    fillColor:      '#d09060',
    hemiSky:        '#e07030',
    hemiGround:     '#180e06',
    hemiIntensity:  0.3,
  },
  day: {
    sunPosition:    [40, 20, -50],
    turbidity:      4,
    rayleigh:       1.5,
    mieCoefficient: 0.003,
    mieDirectionalG: 0.85,
    fogColor:       '#0c1f17',
    fogNear:        12,
    fogFar:         58,
    ambientColor:   '#c5ddd0',
    ambientIntensity: 0.35,
    sunColor:       '#ffe4a0',
    sunIntensity:   2.5,
    fillColor:      '#8ec5d0',
    hemiSky:        '#a3cfbb',
    hemiGround:     '#0a1410',
    hemiIntensity:  0.45,
  },
  golden: {
    sunPosition:    [20, 5, -48],
    turbidity:      7,
    rayleigh:       2.9,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.9,
    fogColor:       '#150e08',
    fogNear:        10,
    fogFar:         50,
    ambientColor:   '#e0884a',
    ambientIntensity: 0.4,
    sunColor:       '#ff8833',
    sunIntensity:   1.8,
    fillColor:      '#c07850',
    hemiSky:        '#e06820',
    hemiGround:     '#100805',
    hemiIntensity:  0.32,
  },
  sunset: {
    sunPosition:    [5, 1.5, -42],
    turbidity:      8,
    rayleigh:       3.2,
    mieCoefficient: 0.007,
    mieDirectionalG: 0.92,
    fogColor:       '#0e0a12',
    fogNear:        9,
    fogFar:         44,
    ambientColor:   '#cc6040',
    ambientIntensity: 0.3,
    sunColor:       '#ff5522',
    sunIntensity:   0.8,
    fillColor:      '#aa5030',
    hemiSky:        '#cc4010',
    hemiGround:     '#0e0605',
    hemiIntensity:  0.22,
  },
  dusk: {
    sunPosition:    [0, -2, -40],
    turbidity:      2,
    rayleigh:       0.5,
    mieCoefficient: 0.002,
    mieDirectionalG: 0.75,
    fogColor:       '#080810',
    fogNear:        7,
    fogFar:         38,
    ambientColor:   '#2a2040',
    ambientIntensity: 0.18,
    sunColor:       '#553366',
    sunIntensity:   0.2,
    fillColor:      '#302040',
    hemiSky:        '#18102a',
    hemiGround:     '#060408',
    hemiIntensity:  0.14,
  },
}

// ── Weather modifiers applied on top of the phase preset ─────────────────────
function applyWeatherModifier(preset, weather) {
  const { condition, cloudCover, isRainy, isStormy, isFoggy, isCloudy } = weather
  const p = { ...preset }

  if (isStormy) {
    p.turbidity      = Math.max(p.turbidity, 14)
    p.rayleigh       = Math.max(p.rayleigh, 4.0)
    p.fogNear        = Math.min(p.fogNear, 5)
    p.fogFar         = Math.min(p.fogFar, 28)
    p.ambientIntensity *= 0.45
    p.sunIntensity   *= 0.15
    p.fogColor       = '#06090a'
  } else if (isRainy) {
    p.turbidity      = Math.max(p.turbidity, 10)
    p.rayleigh       = Math.max(p.rayleigh, 3.0)
    p.fogNear        = Math.min(p.fogNear, 7)
    p.fogFar         = Math.min(p.fogFar, 36)
    p.ambientIntensity *= 0.6
    p.sunIntensity   *= 0.3
  } else if (isFoggy) {
    p.turbidity      = Math.max(p.turbidity, 8)
    p.fogNear        = Math.min(p.fogNear, 4)
    p.fogFar         = Math.min(p.fogFar, 22)
    p.ambientIntensity *= 0.7
    p.sunIntensity   *= 0.4
  } else if (isCloudy || cloudCover > 70) {
    p.turbidity      = Math.min(p.turbidity + 4, 12)
    p.rayleigh       = Math.min(p.rayleigh + 1, 4)
    p.ambientIntensity *= 0.75
    p.sunIntensity   *= 0.5
  }

  return p
}

// ── Cloud appearance per condition and phase ──────────────────────────────────
function computeCloudParams(weather, phase) {
  const { condition, cloudCover, isRainy, isStormy, isFoggy, isCloudy } = weather

  // Night hides clouds almost completely
  const isNight = phase === 'night' || phase === 'dusk'
  const isDawn  = phase === 'dawn' || phase === 'sunrise'
  const isGolden = phase === 'golden' || phase === 'sunset'

  let color, opacity, count, speed

  if (isStormy) {
    color   = '#fefdfb'
    opacity = 0.92
    count   = 5
    speed   = 0.2
  } else if (isRainy) {
    color   = '#fefdfb'
    opacity = 0.78
    count   = 4
    speed   = 0.18
  } else if (isFoggy) {
    color   = '#fefdfb'
    opacity = 0.65
    count   = 3
    speed   = 0.06
  } else if (isCloudy || cloudCover > 70) {
    color   = '#fefdfb'
    opacity = 0.72
    count   = 4
    speed   = 0.1
  } else if (condition === 'partly_cloudy' || cloudCover > 30) {
    color   = '#fefdfb'
    opacity = isNight ? 0.25 : 0.55
    count   = 2
    speed   = 0.1
  } else {
    // Clear sky — very faint high cirrus
    color   = '#fefdfb'
    opacity = isNight ? 0.12 : 0.35
    count   = 1
    speed   = 0.07
  }

  return { color, opacity, count, speed }
}

// ── Provider ──────────────────────────────────────────────────────────────────
export default function WeatherProvider({ children }) {
  const weather = useWeather()
  const time    = useTimeOfDay()

  const value = useMemo(() => {
    const basePreset = SKY_PRESETS[time.phase] ?? SKY_PRESETS.day
    const skyParams  = applyWeatherModifier(basePreset, weather)
    const cloudParams = computeCloudParams(weather, time.phase)

    return {
      weather,
      time,
      skyParams,
      cloudParams,
    }
  }, [weather, time])

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  )
}
