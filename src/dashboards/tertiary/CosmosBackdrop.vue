<template>
  <!--
    CosmosBackdrop — the deep-space "atmosphere" that sits BEHIND the star field
    on the Tertiary dashboard. A cheap GLSL shader (OGL) paints drifting nebula
    clouds (star nurseries), a pooled cosmic haze, a couple of faint distant
    galaxies, and a soft vignette — turning the flat black into real depth.
    Purely decorative + opaque base; nodes/planets/rocket render far above it.
  -->
  <div ref="ctn" class="cosmosbg" aria-hidden="true"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Renderer, Program, Mesh, Triangle } from 'ogl'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const { galaxyDpr, reduced } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const freeze = () => prefersReduce || reduced.value

const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }
`
const fragment = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec3 uRes;
varying vec2 vUv;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(11.3, 7.7); a *= .5; }
  return v;
}
float galaxy(vec2 p, vec2 c, mat2 rot, vec2 sc, float coreI) {
  vec2 d = rot * (p - c);
  float halo = exp(-dot(d * sc, d * sc));
  float core = exp(-dot(d * 9.0, d * 9.0)) * coreI;
  return halo + core;
}

void main() {
  vec2 uv = vUv;
  vec2 p = vec2((uv.x - 0.5) * uRes.z, uv.y - 0.5); // aspect-correct, centered
  float t = uTime;

  // deep-space base
  vec3 col = mix(vec3(0.020, 0.030, 0.052), vec3(0.004, 0.007, 0.016), clamp(length(p) * 0.7, 0., 1.));

  // domain-warped nebula clouds (slow drift + morph)
  vec2 q = p * 1.1 + vec2(t * 0.012, t * 0.008);
  vec2 warp = vec2(fbm(q + vec2(0.0, 1.7)), fbm(q + vec2(4.3, 2.1)));
  float neb = smoothstep(0.45, 1.0, fbm(p * 1.4 + warp * 1.6 + vec2(t * 0.010, -t * 0.006)));
  float neb2 = smoothstep(0.55, 1.05, fbm(p * 2.1 - warp * 1.2 + vec2(-t * 0.008, t * 0.011)));
  col += vec3(0.10, 0.26, 0.42) * neb * 0.50;   // teal-blue cloud
  col += vec3(0.24, 0.12, 0.30) * neb2 * 0.30;  // faint warm-violet breath

  // pooled haze glow (upper-left)
  col += vec3(0.07, 0.13, 0.22) * exp(-length(p - vec2(-0.55, 0.34)) * 1.5) * 0.6;

  // distant galaxies (gentle parallax)
  vec2 g1 = vec2(0.62, -0.28) + vec2(sin(t * 0.02), cos(t * 0.015)) * 0.02;
  col += galaxy(p, g1, mat2(0.8, -0.6, 0.6, 0.8), vec2(2.2, 4.6), 0.9) * vec3(0.52, 0.56, 0.70) * 0.55;
  col += galaxy(p, vec2(-0.72, -0.02), mat2(0.9, 0.4, -0.4, 0.9), vec2(3.0, 6.0), 0.6) * vec3(0.46, 0.50, 0.62) * 0.42;

  // vignette so the centre + the path read cleanly
  col *= 0.72 + 0.28 * smoothstep(1.3, 0.35, length(p));

  gl_FragColor = vec4(col, 1.0);
}
`

const ctn = ref(null)
let dispose = null
onMounted(() => {
  const el = ctn.value
  if (!el) return
  const renderer = new Renderer({ dpr: galaxyDpr.value, alpha: false })
  const gl = renderer.gl
  gl.clearColor(0, 0, 0, 1)
  const program = new Program(gl, {
    vertex, fragment,
    uniforms: { uTime: { value: 0 }, uRes: { value: [1, 1, 1] } },
  })
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
  el.appendChild(gl.canvas)

  function resize() {
    renderer.setSize(el.offsetWidth, el.offsetHeight)
    program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height, el.offsetWidth / Math.max(1, el.offsetHeight)]
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize()

  let raf = 0
  if (freeze()) {
    program.uniforms.uTime.value = 24 // a pleasant frozen frame
    renderer.render({ scene: mesh })
  } else {
    const frame = (now) => { raf = requestAnimationFrame(frame); program.uniforms.uTime.value = now / 1000; renderer.render({ scene: mesh }) }
    raf = requestAnimationFrame(frame)
  }

  dispose = () => {
    cancelAnimationFrame(raf); ro.disconnect()
    if (gl.canvas.parentElement === el) el.removeChild(gl.canvas)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
})
onBeforeUnmount(() => dispose?.())
</script>

<style scoped>
.cosmosbg { position: absolute; inset: 0; overflow: hidden; z-index: 0; }
.cosmosbg :deep(canvas) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
</style>
