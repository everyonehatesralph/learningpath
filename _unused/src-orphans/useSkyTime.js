/**
 * Sky time composable — returns sky colors based on user's local time
 */
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { lerpColor } from '../utils/colors.js'

export function useSkyTime() {
  const now = ref(new Date())
  let interval = null

  onMounted(() => {
    interval = setInterval(() => { now.value = new Date() }, 60000)
  })
  onUnmounted(() => {
    if (interval) clearInterval(interval)
  })

  const hour = computed(() => now.value.getHours())
  const minute = computed(() => now.value.getMinutes())
  const timeProgress = computed(() => hour.value + minute.value / 60)

  const sky = computed(() => {
    const t = timeProgress.value

    // Night: 20:00 - 5:00
    if (t >= 20 || t < 5) {
      return {
        period: 'night', skyTop: '#0a1628', skyMid: '#121e3d', skyBottom: '#1a2744',
        sunColor: '#C5CAE9', sunOpacity: 0, sunY: 200,
        cloudOpacity: 0.05, starsVisible: true, moonVisible: true,
        grassColor: '#2E5030', labelColor: '#7986CB', isNight: true,
      }
    }

    // Dawn: 5:00 - 7:00
    if (t >= 5 && t < 7) {
      const p = (t - 5) / 2
      return {
        period: 'dawn',
        skyTop: lerpColor('#1a2744', '#87CEEB', p),
        skyMid: lerpColor('#2d1b4e', '#FFB74D', p * 0.7),
        skyBottom: lerpColor('#4a1942', '#FFE0B2', p),
        sunColor: '#FF8A65', sunOpacity: p * 0.8, sunY: 140 - p * 60,
        cloudOpacity: 0.1 + p * 0.1, starsVisible: p < 0.5, moonVisible: false,
        grassColor: lerpColor('#2E5030', '#66BB6A', p),
        labelColor: lerpColor('#7986CB', '#5D4037', p), isNight: false,
      }
    }

    // Morning: 7:00 - 10:00
    if (t >= 7 && t < 10) {
      return {
        period: 'morning', skyTop: '#87CEEB', skyMid: '#B8E4F9', skyBottom: '#d4f0d4',
        sunColor: '#FFD54F', sunOpacity: 0.7, sunY: 60,
        cloudOpacity: 0.2, starsVisible: false, moonVisible: false,
        grassColor: '#66BB6A', labelColor: '#5D4037', isNight: false,
      }
    }

    // Midday: 10:00 - 16:00
    if (t >= 10 && t < 16) {
      return {
        period: 'day', skyTop: '#64B5F6', skyMid: '#90CAF9', skyBottom: '#c8e6c9',
        sunColor: '#FFF176', sunOpacity: 0.8, sunY: 45,
        cloudOpacity: 0.18, starsVisible: false, moonVisible: false,
        grassColor: '#66BB6A', labelColor: '#5D4037', isNight: false,
      }
    }

    // Golden hour: 16:00 - 18:00
    if (t >= 16 && t < 18) {
      const p = (t - 16) / 2
      return {
        period: 'golden',
        skyTop: lerpColor('#64B5F6', '#FF8A65', p * 0.5),
        skyMid: lerpColor('#90CAF9', '#FFCC80', p),
        skyBottom: lerpColor('#c8e6c9', '#FFE0B2', p * 0.7),
        sunColor: '#FF9800', sunOpacity: 0.8, sunY: 45 + p * 40,
        cloudOpacity: 0.15 + p * 0.05, starsVisible: false, moonVisible: false,
        grassColor: lerpColor('#66BB6A', '#558B2F', p * 0.3),
        labelColor: '#5D4037', isNight: false,
      }
    }

    // Sunset: 18:00 - 20:00
    const p = (t - 18) / 2
    return {
      period: 'sunset',
      skyTop: lerpColor('#FF8A65', '#1a2744', p),
      skyMid: lerpColor('#FFCC80', '#4a1942', p),
      skyBottom: lerpColor('#FFE0B2', '#2d1b4e', p),
      sunColor: '#E64A19', sunOpacity: 0.6 * (1 - p), sunY: 85 + p * 60,
      cloudOpacity: 0.12 * (1 - p * 0.5), starsVisible: p > 0.5, moonVisible: p > 0.7,
      grassColor: lerpColor('#558B2F', '#2E5030', p),
      labelColor: lerpColor('#5D4037', '#7986CB', p), isNight: p > 0.5,
    }
  })

  return { sky, hour, minute, now }
}
