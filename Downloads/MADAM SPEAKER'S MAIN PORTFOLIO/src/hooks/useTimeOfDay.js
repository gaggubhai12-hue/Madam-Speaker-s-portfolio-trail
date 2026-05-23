import { useState, useEffect } from 'react'

// ── Mumbai / IST Solar Schedule (annual average, IST = UTC+5:30) ──────────────
// These match Mumbai's approximate solar events year-round (±25 min seasonal var)
const SOLAR = {
  civilDawn:       5 * 60 + 35,   // 05:35 IST
  sunrise:         6 * 60 + 5,    // 06:05 IST
  goldenMorning:   7 * 60 + 0,    // 07:00 IST
  solarNoon:       13 * 60 + 0,   // 13:00 IST
  goldenEvening:   18 * 60 + 30,  // 18:30 IST
  sunset:          19 * 60 + 15,  // 19:15 IST
  civilDusk:       19 * 60 + 45,  // 19:45 IST
  astronomicalNight: 20 * 60 + 10,// 20:10 IST
}

// Returns current IST total minutes since midnight (0–1440)
function getISTMinutes() {
  const now = new Date()
  // IST = UTC + 5h30m = UTC + 330min
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60 * 1000
  const istMs  = utcMs + 330 * 60 * 1000
  const istDate = new Date(istMs)
  return istDate.getHours() * 60 + istDate.getMinutes() + istDate.getSeconds() / 60
}

// Maps IST minutes to a named time phase
function getPhase(min) {
  const s = SOLAR
  if (min < s.civilDawn || min >= s.astronomicalNight) return 'night'
  if (min < s.sunrise)                                  return 'dawn'
  if (min < s.goldenMorning)                            return 'sunrise'
  if (min < s.goldenEvening)                            return 'day'
  if (min < s.sunset)                                   return 'golden'
  if (min < s.civilDusk)                                return 'sunset'
  return 'dusk'
}

// sunProgress: 0 = midnight, 0.25 = 06:00, 0.5 = noon, 0.75 = 18:00, 1 = midnight
function getSunProgress(min) {
  return min / 1440
}

// Smooth 0-1 interpolation within a range
function remap(val, lo, hi) {
  return Math.max(0, Math.min(1, (val - lo) / (hi - lo)))
}

// Computes a 0-1 'sky brightness' — 0=fully dark, 1=full noon, with smooth easing
function getSkyBrightness(min) {
  const s = SOLAR
  if (min < s.civilDawn)         return 0
  if (min < s.sunrise)           return remap(min, s.civilDawn, s.sunrise) * 0.15
  if (min < s.goldenMorning)     return 0.15 + remap(min, s.sunrise, s.goldenMorning) * 0.55
  if (min < s.solarNoon)         return 0.7  + remap(min, s.goldenMorning, s.solarNoon) * 0.3
  if (min < s.goldenEvening)     return 1.0  - remap(min, s.solarNoon, s.goldenEvening) * 0.3
  if (min < s.sunset)            return 0.7  - remap(min, s.goldenEvening, s.sunset) * 0.55
  if (min < s.astronomicalNight) return 0.15 - remap(min, s.sunset, s.astronomicalNight) * 0.15
  return 0
}

export default function useTimeOfDay() {
  const [timeState, setTimeState] = useState(() => {
    const min = getISTMinutes()
    return {
      istMinutes:    min,
      phase:         getPhase(min),
      sunProgress:   getSunProgress(min),
      skyBrightness: getSkyBrightness(min),
      isDaytime:     min >= SOLAR.sunrise && min < SOLAR.sunset,
      isNight:       min < SOLAR.civilDawn || min >= SOLAR.astronomicalNight,
      istHour:       Math.floor(min / 60),
      istMin:        Math.floor(min % 60),
      solar:         SOLAR,
    }
  })

  useEffect(() => {
    // Update every 30 seconds for smooth transitions
    const tick = () => {
      const min = getISTMinutes()
      setTimeState({
        istMinutes:    min,
        phase:         getPhase(min),
        sunProgress:   getSunProgress(min),
        skyBrightness: getSkyBrightness(min),
        isDaytime:     min >= SOLAR.sunrise && min < SOLAR.sunset,
        isNight:       min < SOLAR.civilDawn || min >= SOLAR.astronomicalNight,
        istHour:       Math.floor(min / 60),
        istMin:        Math.floor(min % 60),
        solar:         SOLAR,
      })
    }
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])

  return timeState
}
