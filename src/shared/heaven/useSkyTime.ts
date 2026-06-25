/**
 * useSkyTime — timezone engine + day-phase / sun-position logic for the
 * Cartoon Heaven background (Grade 7-9 dashboard).
 *
 * Everything is driven by the *local time of the selected country*. We never
 * ship timezone data — `Intl.DateTimeFormat` already knows every IANA zone, so
 * we just ask it for the wall-clock time in the target zone. Zero libraries,
 * zero image assets, fully reactive, updates every minute without a refresh.
 */
import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue'

/** The eight phases of the heaven cycle. */
export type DayPhase =
  | 'night'
  | 'sunrise'
  | 'morning'
  | 'noon'
  | 'afternoon'
  | 'sunset'
  | 'goldenHour'
  | 'twilight'

export interface CountryTime {
  timeZone: string
  hours: number
  minutes: number
  seconds: number
  /** Continuous 0–24 hour value (h + m/60 + s/3600) — drives all interpolation. */
  fractionalHour: number
}

export interface SunPosition {
  /** Horizontal position across the sky, 0 (east/left) → 100 (west/right). */
  x: number
  /** Vertical position, small near the top (high sun) → large near the horizon. */
  y: number
  /** 0 at the horizon → 1 at solar noon. */
  altitude: number
}

/**
 * Friendly country name → IANA timezone. Extend freely; anything not listed
 * falls back to the browser's own zone so the sky always reflects *somewhere*
 * real. The US intentionally maps to a single default — pass an explicit
 * `timezone` to `setCountry` to pick a specific US zone.
 */
export const COUNTRY_TIMEZONES: Record<string, string> = {
  Philippines: 'Asia/Manila',
  Japan: 'Asia/Tokyo',
  'United States': 'America/New_York',
  Australia: 'Australia/Sydney',
  'United Kingdom': 'Europe/London',
  India: 'Asia/Kolkata',
  Singapore: 'Asia/Singapore',
  Indonesia: 'Asia/Jakarta',
  Malaysia: 'Asia/Kuala_Lumpur',
  'South Korea': 'Asia/Seoul',
  China: 'Asia/Shanghai',
  Thailand: 'Asia/Bangkok',
  Vietnam: 'Asia/Ho_Chi_Minh',
  Canada: 'America/Toronto',
  Mexico: 'America/Mexico_City',
  Brazil: 'America/Sao_Paulo',
  Germany: 'Europe/Berlin',
  France: 'Europe/Paris',
  Spain: 'Europe/Madrid',
  Italy: 'Europe/Rome',
  'New Zealand': 'Pacific/Auckland',
  'United Arab Emirates': 'Asia/Dubai',
  'Saudi Arabia': 'Asia/Riyadh',
  'South Africa': 'Africa/Johannesburg',
}

/** Resolve the IANA zone for a country (explicit tz wins, browser zone is the fallback). */
export function timeZoneFor(country?: string | null, timezone?: string | null): string {
  if (timezone) return timezone
  if (country && COUNTRY_TIMEZONES[country]) return COUNTRY_TIMEZONES[country]
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** Read the wall-clock time of a zone from a UTC instant via Intl (no math, no DST bugs). */
function partsInZone(date: Date, timeZone: string) {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    const map: Record<string, number> = {}
    for (const p of fmt.formatToParts(date)) {
      if (p.type === 'hour' || p.type === 'minute' || p.type === 'second') map[p.type] = Number(p.value)
    }
    let hours = map.hour ?? 0
    if (hours === 24) hours = 0 // some engines emit "24" at midnight
    return { hours, minutes: map.minute ?? 0, seconds: map.second ?? 0 }
  } catch {
    return { hours: date.getHours(), minutes: date.getMinutes(), seconds: date.getSeconds() }
  }
}

/** Current local time of a country (or explicit timezone). */
export function getCountryTime(country?: string | null, timezone?: string | null, at: Date = new Date()): CountryTime {
  const timeZone = timeZoneFor(country, timezone)
  const { hours, minutes, seconds } = partsInZone(at, timeZone)
  return { timeZone, hours, minutes, seconds, fractionalHour: hours + minutes / 60 + seconds / 3600 }
}

/** Map a continuous hour (0–24) to one of the eight named phases. */
export function getDayPhase(hour: number): DayPhase {
  const h = ((hour % 24) + 24) % 24
  if (h < 5) return 'night'
  if (h < 6.5) return 'sunrise'
  if (h < 10) return 'morning'
  if (h < 14) return 'noon'
  if (h < 17) return 'afternoon'
  if (h < 18.5) return 'sunset'
  if (h < 19.75) return 'goldenHour'
  if (h < 21) return 'twilight'
  return 'night'
}

const SUNRISE = 5.5
const SUNSET = 18.75

/** Sun arc: east→west horizontally, sine-curve altitude peaking at solar noon. */
export function getSunPosition(hour: number): SunPosition {
  const h = ((hour % 24) + 24) % 24
  const p = Math.min(1, Math.max(0, (h - SUNRISE) / (SUNSET - SUNRISE)))
  const altitude = Math.sin(p * Math.PI) // 0 at horizon, 1 at noon
  const x = 8 + p * 84 // 8% → 92%
  const y = 74 - altitude * 60 // 74% (horizon) → 14% (high)
  return { x, y, altitude }
}

/** The moon takes the complementary arc; we keep it gently high for a cartoon feel. */
export function getMoonPosition(hour: number): SunPosition {
  const h = ((hour % 24) + 24) % 24
  // night window wraps midnight: ~18.75 → 6.0
  const nightStart = 18.75
  const nightEnd = 30 // 6.0 + 24
  const hh = h < 6 ? h + 24 : h
  const p = Math.min(1, Math.max(0, (hh - nightStart) / (nightEnd - nightStart)))
  const altitude = Math.sin(p * Math.PI)
  const x = 14 + p * 70
  const y = 64 - altitude * 44
  return { x, y, altitude }
}

export interface UseSkyTimeOptions {
  country?: string | null
  timezone?: string | null
  /** Force a specific hour (0–24) — used by previews/QA; null = real time. */
  previewHour?: number | null
}

/**
 * Reactive time source. Ticks every minute, re-syncs when the tab regains
 * focus, and exposes the country's local hour + derived phase / sun position.
 */
export function useSkyTime(options: UseSkyTimeOptions = {}) {
  const country = ref<string | null>(options.country ?? null)
  const timezone = ref<string | null>(options.timezone ?? null)
  const previewHour = ref<number | null>(options.previewHour ?? null)
  const now = ref<number>(Date.now())

  let timer: ReturnType<typeof setInterval> | null = null
  const tick = () => { now.value = Date.now() }
  const onVisible = () => { if (!document.hidden) tick() }

  onMounted(() => {
    tick()
    timer = setInterval(tick, 60_000) // update every minute, no refresh needed
    document.addEventListener('visibilitychange', onVisible)
  })
  onUnmounted(() => {
    if (timer) clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  })

  // DEV/QA override: localStorage 'peech.sky.previewHour' lets us freeze a phase.
  // Guard the missing/empty case explicitly: getItem returns null when the key
  // is absent, and Number(null) === 0 (a *finite* number) — which silently froze
  // "Live" mode at midnight instead of letting it fall through to real local time.
  const devPreview = (() => {
    try {
      if (!import.meta.env.DEV) return null
      const raw = localStorage.getItem('peech.sky.previewHour')
      if (raw == null || raw.trim() === '') return null
      const v = Number(raw)
      return Number.isFinite(v) ? v : null
    } catch { return null }
  })()

  const fractionalHour = computed<number>(() => {
    const forced = previewHour.value ?? devPreview
    if (forced != null) return ((forced % 24) + 24) % 24
    void now.value // reactive dependency — recompute on each tick
    return getCountryTime(country.value, timezone.value).fractionalHour
  })

  const localTime = computed<CountryTime>(() => {
    void now.value
    return getCountryTime(country.value, timezone.value)
  })

  const phase = computed<DayPhase>(() => getDayPhase(fractionalHour.value))
  const sunPosition = computed<SunPosition>(() => getSunPosition(fractionalHour.value))
  const moonPosition = computed<SunPosition>(() => getMoonPosition(fractionalHour.value))

  function setCountry(next: string | null, tz: string | null = null) {
    country.value = next
    timezone.value = tz
  }
  function setPreviewHour(h: number | null) { previewHour.value = h }

  return {
    country, timezone, previewHour, now,
    fractionalHour: fractionalHour as Ref<number>,
    localTime, phase, sunPosition, moonPosition,
    setCountry, setPreviewHour,
  }
}
