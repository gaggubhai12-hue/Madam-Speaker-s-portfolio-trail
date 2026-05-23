import { useState, useEffect } from 'react'

// Hyderabad, India coordinates
const LAT = 17.3850
const LON = 78.4867
const REFRESH_MS = 10 * 60 * 1000 // 10 minutes

// Open-Meteo free API — no key needed
const API_URL =
  `https://api.open-meteo.com/v1/forecast` +
  `?latitude=${LAT}&longitude=${LON}` +
  `&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation` +
  `&timezone=Asia%2FKolkata`

// ── WMO Weather Interpretation Codes ──────────────────────────────────────────
// https://open-meteo.com/en/docs#weathervariables
export function interpretWeatherCode(code) {
  if (code === 0)                   return 'clear'
  if (code <= 3)                    return 'partly_cloudy'
  if (code === 45 || code === 48)   return 'fog'
  if (code >= 51 && code <= 57)     return 'drizzle'
  if (code >= 61 && code <= 67)     return 'rain'
  if (code >= 71 && code <= 77)     return 'snow'
  if (code >= 80 && code <= 82)     return 'rain_showers'
  if (code >= 85 && code <= 86)     return 'snow_showers'
  if (code >= 95 && code <= 99)     return 'thunderstorm'
  return 'clear'
}

const DEFAULT_WEATHER = {
  weatherCode: 1,
  condition: 'partly_cloudy',
  cloudCover: 30,       // percent 0-100
  temperature: 32,
  windSpeed: 10,
  precipitation: 0,
  isClear: false,
  isPartlyCloudy: true,
  isCloudy: false,
  isFoggy: false,
  isRainy: false,
  isStormy: false,
  loaded: false,
  error: null,
}

export default function useWeather() {
  const [weather, setWeather] = useState(DEFAULT_WEATHER)

  const fetchWeather = async () => {
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      const c = json.current

      const code      = c.weather_code ?? 1
      const condition = interpretWeatherCode(code)
      const cloud     = c.cloud_cover ?? 30

      setWeather({
        weatherCode:     code,
        condition,
        cloudCover:      cloud,
        temperature:     c.temperature_2m ?? 32,
        windSpeed:       c.wind_speed_10m ?? 10,
        precipitation:   c.precipitation ?? 0,
        isClear:         condition === 'clear',
        isPartlyCloudy:  condition === 'partly_cloudy',
        isCloudy:        condition === 'fog' || cloud > 70,
        isFoggy:         condition === 'fog',
        isRainy:         ['drizzle', 'rain', 'rain_showers'].includes(condition),
        isStormy:        condition === 'thunderstorm',
        loaded:          true,
        error:           null,
      })
    } catch (err) {
      console.warn('[useWeather] Failed to fetch weather:', err.message)
      // Keep previous data on error, just flag it
      setWeather(prev => ({ ...prev, error: err.message }))
    }
  }

  useEffect(() => {
    fetchWeather()
    const timer = setInterval(fetchWeather, REFRESH_MS)
    return () => clearInterval(timer)
  }, [])

  return weather
}
