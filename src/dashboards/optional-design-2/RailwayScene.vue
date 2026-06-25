<template>
  <!--
    The Manila Railway diorama — the WHOLE line on one screen. Four stacked
    shelves (Historic Manila at the bottom → Metro → Nature → Future on top),
    the track serpentining left↔right with U-turns at the edges; the
    nature→future turn hides inside a tunnel. All colours are --rw-* tokens
    (day → night via the sky engine). 1 unit = 1 px; no scrolling, ever.
  -->
  <svg class="rw" :class="{ calm }" :viewBox="`0 0 ${world.W} ${world.H}`" preserveAspectRatio="none">
    <defs>
      <!-- per-shelf sky: lighter near each shelf's own horizon (live phase colours) -->
      <linearGradient id="rwSkyTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--rw-skyA)" />
        <stop offset="1" style="stop-color: var(--rw-skyB)" />
      </linearGradient>
      <linearGradient id="rwSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--rw-skyB)" />
        <stop offset="1" style="stop-color: var(--rw-skyC)" />
      </linearGradient>
      <linearGradient id="rwGround" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--rw-ground)" />
        <stop offset="1" style="stop-color: color-mix(in srgb, var(--rw-ground) 72%, #1a1408)" />
      </linearGradient>
      <linearGradient id="rwGroundAlt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--rw-groundAlt)" />
        <stop offset="1" style="stop-color: color-mix(in srgb, var(--rw-groundAlt) 72%, #0c1a08)" />
      </linearGradient>
      <linearGradient id="rwShelfShadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity="0.26" />
        <stop offset="1" stop-color="#000" stop-opacity="0" />
      </linearGradient>
    </defs>

    <!-- ════ shelves (stacked diorama: each band owns an opaque sky + ground) ════ -->
    <g v-for="band in world.bands" :key="'b' + band.chapterIdx" class="band">
      <!-- opaque shelf sky (the top shelf's sky extends to the stage top) -->
      <rect x="0" :y="band.chapterIdx === 3 ? 0 : band.y0" :width="world.W"
            :height="band.groundY - (band.chapterIdx === 3 ? 0 : band.y0)"
            :fill="band.chapterIdx === 3 ? 'url(#rwSkyTop)' : 'url(#rwSky)'" />
      <!-- shelf ground -->
      <rect x="0" :y="band.groundY" :width="world.W" :height="(band.chapterIdx === 0 ? world.H : band.y1) - band.groundY"
            :fill="band.theme === 'nature' ? 'url(#rwGroundAlt)' : 'url(#rwGround)'" />
      <!-- horizon haze where buildings meet the ground (atmospheric depth) -->
      <rect x="0" :y="band.groundY - band.rowH * 0.18" :width="world.W" :height="band.rowH * 0.18"
            style="fill: var(--rw-hazeC)" opacity="0.16" />
      <!-- soft drop shadow cast by the shelf above -->
      <rect v-if="band.chapterIdx !== 3" x="0" :y="band.y0" :width="world.W" :height="band.rowH * 0.1" fill="url(#rwShelfShadow)" />
      <!-- shelf lip: a thin lit edge under each band grounds the diorama -->
      <rect x="0" :y="band.groundY" :width="world.W" height="2.5" fill="#fff" opacity="0.18" />

      <!-- two-layer connected city silhouette: light grey back row, dark front row -->
      <g>
        <path :d="deco.skylines[band.chapterIdx].back" class="sky-back" />
        <line v-for="(a, i) in deco.skylines[band.chapterIdx].backAnts" :key="'ab' + i"
              class="sky-back-ant" :x1="a.x" :y1="a.y" :x2="a.x" :y2="a.y - a.h" />
        <path :d="deco.skylines[band.chapterIdx].front" class="sky-front" />
        <line v-for="(a, i) in deco.skylines[band.chapterIdx].frontAnts" :key="'af' + i"
              class="sky-front-ant" :x1="a.x" :y1="a.y" :x2="a.x" :y2="a.y - a.h" />
      </g>

      <!-- ── HISTORIC MANILA ── -->
      <template v-if="band.theme === 'historic'">
        <!-- coconut palms line the old town (the houses are retired) -->
        <g v-for="(t, i) in deco.histTrees" :key="'ht' + i" :transform="`translate(${t.x} ${band.groundY}) scale(${t.s})`">
          <path d="M0,0 C2,-12 0,-26 -3,-36" stroke="#7A5230" stroke-width="4.5" fill="none" stroke-linecap="round" />
          <g fill="var(--rw-foliageHi)">
            <path d="M-3,-36 Q-18,-42 -27,-34 Q-14,-34 -3,-33 Z" />
            <path d="M-3,-36 Q-13,-48 -25,-48 Q-12,-42 -3,-34 Z" />
            <path d="M-3,-36 Q4,-50 17,-48 Q6,-42 -1,-34 Z" />
            <path d="M-3,-36 Q13,-42 21,-32 Q8,-34 -2,-33 Z" />
          </g>
          <circle cx="-6" cy="-33" r="2.6" fill="#6E4F30" />
          <circle cx="-1" cy="-31.5" r="2.6" fill="#8A5A36" />
          <circle cx="3.5" cy="-33" r="2.6" fill="#6E4F30" />
        </g>
        <g v-for="(l, i) in deco.lamps" :key="'lp' + i" :transform="`translate(${l} ${band.groundY}) scale(${world.rowH / 260})`">
          <path d="M0,0 L0,-40 Q0,-48 8,-48" stroke="#4A4036" stroke-width="3" fill="none" stroke-linecap="round" />
          <circle class="lamp" cx="10" cy="-48" r="4" />
        </g>
      </template>

      <!-- ── MODERN METRO MANILA ── -->
      <template v-else-if="band.theme === 'metro'">
        <g v-for="(t, i) in deco.towers" :key="'tw' + i" :transform="`translate(${t.x} ${band.groundY})`">
          <rect :x="-t.w / 2" :y="-t.h" :width="t.w" :height="t.h" rx="3"
                :style="t.far ? 'fill: color-mix(in srgb, var(--rw-bldC) 45%, var(--rw-skyC))' : 'fill: var(--rw-glass)'"
                :stroke="t.far ? 'none' : '#5B7A94'" stroke-width="1.6" />
          <rect v-if="!t.far" :x="0" :y="-t.h" :width="t.w / 2" :height="t.h" rx="3" fill="#ffffff" opacity="0.06" />
          <template v-if="t.kind === 'spire' && !t.far">
            <path :d="`M${-t.w / 2},${-t.h} L0,${-t.h - 9} L${t.w / 2},${-t.h} Z`" fill="var(--rw-glass)" stroke="#5B7A94" stroke-width="1.6" />
            <line x1="0" :y1="-t.h - 9" x2="0" :y2="-t.h - 22" stroke="#5B7A94" stroke-width="2" stroke-linecap="round" />
            <circle class="aircraft" cx="0" :cy="-t.h - 24" r="2.2" />
          </template>
          <rect v-if="t.tank && !t.far && t.kind !== 'spire'" :x="-t.w / 4" :y="-t.h - 6" :width="t.w / 4" height="6" rx="2" fill="#5B7A94" />
          <template v-if="!t.far">
            <rect v-for="wy in Math.floor((t.h - 14) / 12)" :key="'wyl'+wy" class="win" :x="-t.w / 2 + 5" :y="-t.h + 8 + wy * 12" :width="t.w / 3 - 2" height="7" rx="1.5" />
            <rect v-for="wy in Math.floor((t.h - 14) / 12)" :key="'wyr'+wy" class="win" :x="1" :y="-t.h + 8 + wy * 12" :width="t.w / 3 - 2" height="7" rx="1.5" />
          </template>
        </g>
        <!-- rooftop billboards (mounted on real towers, not floating) -->
        <g v-for="(bb, i) in deco.billboards" :key="'bb' + i" :transform="`translate(${bb.x} ${bb.y})`">
          <line x1="-12" y1="13" x2="-12" y2="24" stroke="#5A6066" stroke-width="3" />
          <line x1="12" y1="13" x2="12" y2="24" stroke="#5A6066" stroke-width="3" />
          <rect x="-26" y="-13" width="52" height="27" rx="4" class="billboard" />
          <text y="5" text-anchor="middle" class="bb-txt">{{ bb.txt }}</text>
        </g>
        <!-- pocket parks between the towers -->
        <g v-for="(pk, i) in deco.parks" :key="'pk' + i" :transform="`translate(${pk.x} ${band.groundY})`">
          <ellipse cx="0" cy="2" :rx="pk.w" ry="7" fill="var(--rw-groundAlt)" />
          <g v-for="(t, k) in pk.trees" :key="k" :transform="`translate(${t.dx} 0)`">
            <rect x="-2.5" y="-14" width="5" height="14" rx="2" fill="#7A5230" />
            <circle cx="0" cy="-21" :r="t.r" fill="var(--rw-foliageHi)" />
            <circle :cx="-t.r * 0.45" :cy="-21 - t.r * 0.3" :r="t.r * 0.6" fill="var(--rw-foliageHi)" />
            <circle :cx="t.r * 0.45" :cy="-21 - t.r * 0.25" :r="t.r * 0.55" fill="var(--rw-foliageLo)" opacity="0.7" />
          </g>
          <rect x="-9" y="-6" width="18" height="3" rx="1.5" fill="#6E4F30" />
          <rect x="-7" y="-3" width="3" height="3" fill="#6E4F30" />
          <rect x="4" y="-3" width="3" height="3" fill="#6E4F30" />
        </g>
      </template>

      <!-- ── NATURAL WONDERS ── -->
      <template v-else-if="band.theme === 'nature'">
        <!-- far wilderness hills -->
        <path :d="deco.natureFar" fill="var(--rw-foliageLo)" opacity="0.45" />
        <!-- Banaue-style terraced hill -->
        <g v-if="deco.terrace" :transform="`translate(${deco.terrace.x} ${band.groundY})`">
          <path :d="`M-72,0 Q-58,${-band.rowH * 0.38} 0,${-band.rowH * 0.42} Q58,${-band.rowH * 0.38} 72,0 Z`" fill="var(--rw-foliageLo)" />
          <path v-for="s in 4" :key="'tr' + s" class="terrace-step"
                :d="`M${-66 + s * 9},${-s * band.rowH * 0.085} Q0,${-s * band.rowH * 0.085 - 9} ${66 - s * 9},${-s * band.rowH * 0.085}`" />
        </g>
        <!-- Chocolate Hills mounds -->
        <g v-for="(ch, i) in deco.chocoHills" :key="'ch' + i" :transform="`translate(${ch.x} ${band.groundY})`">
          <path :d="`M${-ch.r},0 Q0,${-ch.r * 1.6} ${ch.r},0 Z`" fill="var(--rw-bldB)" />
          <path :d="`M${-ch.r},0 Q${-ch.r * 0.5},${-ch.r * 1.2} 0,${-ch.r * 1.28} L0,0 Z`" fill="#ffffff" opacity="0.1" />
        </g>
        <!-- palms -->
        <g v-for="(p, i) in deco.palms" :key="'pm' + i" :transform="`translate(${p.x} ${band.groundY}) scale(${p.s})`">
          <path d="M0,0 C2,-12 0,-24 -3,-34" stroke="#7A5230" stroke-width="4" fill="none" stroke-linecap="round" />
          <g fill="var(--rw-foliageHi)">
            <path d="M-3,-34 Q-18,-40 -26,-32 Q-14,-32 -3,-31 Z" />
            <path d="M-3,-34 Q-12,-46 -24,-46 Q-12,-40 -3,-32 Z" />
            <path d="M-3,-34 Q4,-48 16,-46 Q6,-40 -1,-32 Z" />
            <path d="M-3,-34 Q12,-40 20,-30 Q8,-32 -2,-31 Z" />
          </g>
        </g>
        <!-- river + waterfall feeding it -->
        <g v-if="deco.river">
          <path :d="`M${deco.river.x - 30},${band.groundY} L${deco.river.x + 30},${band.groundY} L${deco.river.x + 44},${band.y1} L${deco.river.x - 44},${band.y1} Z`" fill="var(--rw-water)" />
          <path class="foam" :d="`M${deco.river.x - 18},${band.groundY + 10} h12 M${deco.river.x + 2},${band.groundY + 20} h14 M${deco.river.x - 10},${band.groundY + 30} h10`" />
          <path :d="`M${deco.river.x - 9},${band.groundY - band.rowH * 0.3} q-3,${band.rowH * 0.16} 0,${band.rowH * 0.3} h18 q3,${-band.rowH * 0.14} 0,${-band.rowH * 0.3} Z`" fill="var(--rw-water)" opacity="0.85" />
          <path class="foam" :d="`M${deco.river.x - 4},${band.groundY - band.rowH * 0.2} v10 M${deco.river.x + 4},${band.groundY - band.rowH * 0.12} v10`" />
        </g>
        <g v-if="nightMagic">
          <circle v-for="(f, i) in deco.fireflies" :key="'ff' + i" class="ffly" :cx="f.x" :cy="f.y" r="2.2" :style="{ animationDuration: f.d + 's', animationDelay: -(i * 0.6) + 's' }" />
        </g>
      </template>

      <!-- ── FUTURE PHILIPPINES ── -->
      <template v-else>
        <!-- coconut palms soften the future city too (the neon spires are retired) -->
        <g v-for="(t, i) in deco.futTrees" :key="'ft' + i" :transform="`translate(${t.x} ${band.groundY}) scale(${t.s})`">
          <path d="M0,0 C2,-12 0,-26 -3,-36" stroke="#7A5230" stroke-width="4.5" fill="none" stroke-linecap="round" />
          <g fill="var(--rw-foliageHi)">
            <path d="M-3,-36 Q-18,-42 -27,-34 Q-14,-34 -3,-33 Z" />
            <path d="M-3,-36 Q-13,-48 -25,-48 Q-12,-42 -3,-34 Z" />
            <path d="M-3,-36 Q4,-50 17,-48 Q6,-42 -1,-34 Z" />
            <path d="M-3,-36 Q13,-42 21,-32 Q8,-34 -2,-33 Z" />
          </g>
          <circle cx="-6" cy="-33" r="2.6" fill="#6E4F30" />
          <circle cx="-1" cy="-31.5" r="2.6" fill="#8A5A36" />
          <circle cx="3.5" cy="-33" r="2.6" fill="#6E4F30" />
        </g>
        <circle v-for="(r, i) in deco.rings" :key="'rg' + i" class="neon-ring" :cx="r.x" :cy="r.y" :r="r.r" :style="{ animationDelay: -i * 1.3 + 's' }" />

        <!-- the Dr. Jose Rizal Monument — the journey's prize, beside the final station -->
        <g :transform="`translate(${deco.rizal.x} ${band.groundY}) scale(${world.rowH / 300})`">
          <ellipse cx="6" cy="3" rx="86" ry="9" fill="var(--rw-stone)" opacity="0.8" />
          <ellipse cx="6" cy="3" rx="86" ry="9" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="1.5" />
          <ellipse cx="-62" cy="0" rx="13" ry="4" fill="var(--rw-groundAlt)" />
          <ellipse cx="76" cy="0" rx="13" ry="4" fill="var(--rw-groundAlt)" />
          <rect x="-40" y="-9" width="80" height="9" rx="2" fill="var(--rw-stone)" stroke="#8A6E52" stroke-width="2" />
          <rect x="-30" y="-19" width="60" height="10" rx="2" fill="var(--rw-stone)" stroke="#8A6E52" stroke-width="2" />
          <path d="M-10,-19 L-7,-92 L7,-92 L10,-19 Z" fill="var(--rw-stone)" stroke="#8A6E52" stroke-width="2" />
          <path d="M-7,-92 L0,-103 L7,-92 Z" fill="var(--rw-stone)" stroke="#8A6E52" stroke-width="1.6" />
          <g transform="translate(0 -19)" fill="#3E4A42">
            <ellipse cx="0" cy="-37" rx="4.2" ry="4.8" />
            <path d="M-6.5,-32 Q0,-35.5 6.5,-32 L8,-12 Q5,-9 6,0 L-6,0 Q-5,-9 -8,-12 Z" />
            <rect x="4" y="-27" width="7" height="4.6" rx="1.2" />
          </g>
          <circle class="lamp" cx="-26" cy="-23" r="3" />
          <circle class="lamp" cx="26" cy="-23" r="3" />
          <g transform="translate(52 0)">
            <line x1="0" y1="0" x2="0" y2="-74" stroke="#4A4036" stroke-width="3" stroke-linecap="round" />
            <g class="rw-flag">
              <rect x="1" y="-73" width="26" height="8" fill="#0038A8" />
              <rect x="1" y="-65" width="26" height="8" fill="#CE1126" />
              <path d="M1,-73 L12,-65 L1,-57 Z" fill="#FDFDFD" />
              <circle cx="5.4" cy="-65" r="1.8" fill="#FCD116" />
            </g>
          </g>
        </g>
      </template>

      <!-- clouds live ONLY in the top sky (no mid-scene cloud clutter) -->
      <g v-if="band.chapterIdx === 3">
        <g v-for="(c, i) in deco.skyClouds" :key="'cl' + i" class="cloud"
           :style="{ animationDuration: c.dur + 's', animationDelay: c.delay + 's' }" :transform="`translate(${c.x} ${c.y})`">
          <ellipse :rx="c.r" :ry="c.r * 0.34" fill="#fff" opacity="0.85" />
          <ellipse :cx="c.r * 0.5" :cy="-c.r * 0.14" :rx="c.r * 0.5" :ry="c.r * 0.24" fill="#fff" opacity="0.85" />
        </g>
      </g>

      <circle v-for="(p, i) in deco.pebblesByBand[band.chapterIdx]" :key="'pb' + i" :cx="p.x" :cy="p.y" :r="p.r" fill="#000" opacity="0.07" />
    </g>

    <!-- ════ the track (side view: dark rail bar + bolts · sleeper blocks · base rail) ════ -->
    <g class="trackg">
      <path :d="world.trackD" class="tk-sleepers" />
      <path :d="world.trackD" class="tk-railbar" />
      <path :d="world.trackD" class="tk-bolts" />
      <path :d="world.trackD" class="tk-base" />
      <path :d="world.trackD" class="tk-done" pathLength="100" :style="{ strokeDashoffset: doneOffset }" />
    </g>

    <!-- truss bridge where the line crosses the river -->
    <g v-if="deco.bridge" :transform="`translate(${deco.bridge.x} ${deco.bridge.y}) rotate(${deco.bridge.angle}) scale(${sScale})`">
      <rect x="-58" y="-4" width="116" height="12" rx="4" fill="#8A6E52" stroke="#5D4226" stroke-width="2" />
      <path d="M-54,-4 L-36,-24 L-18,-4 L0,-24 L18,-4 L36,-24 L54,-4 M-54,-4 H54 M-36,-24 H36" stroke="#B5543C" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </g>

    <!-- chapter gantries at each shelf entrance -->
    <g v-for="(gt, i) in deco.gantries" :key="'gt' + i" class="gantry" :transform="`translate(${gt.x} ${gt.y}) scale(${sScale * 0.82})`">
      <line x1="-62" y1="0" x2="-62" y2="-74" stroke="#5A6066" stroke-width="5" stroke-linecap="round" />
      <line x1="62" y1="0" x2="62" y2="-74" stroke="#5A6066" stroke-width="5" stroke-linecap="round" />
      <rect x="-78" y="-100" width="156" height="30" rx="8" fill="rgba(16,24,38,.88)" stroke="rgba(255,255,255,.4)" stroke-width="1.5" />
      <text y="-79.5" text-anchor="middle" class="gantry-txt">{{ gt.name }}</text>
    </g>

    <!-- ════ stations ════ -->
    <g v-for="(s, i) in world.stations" :key="s.stationId" :data-i="i" :transform="`translate(${s.x} ${s.y - 6}) scale(${sScale})`">
      <RailStation
        :ref="(el) => (stRefs[i] = el)"
        :station="stationsById[s.stationId]"
        :state="stateOf(i)"
        :theme="world.bands[s.chapterIdx].theme"
        :terminal="s.terminal"
        :index="(i % 5) + 1"
        :total="5"
        :num="i + 1"
        :calm="calm"
        @activate="$emit('activate', $event)"
      />
    </g>

    <!-- ════ the student's train ════ -->
    <g class="train" :class="{ moving }">
      <g v-for="(c, k) in carTransforms" :key="'car' + k" :transform="c">
        <rect x="-26" y="-30" width="52" height="25" rx="7" fill="#2E6B5E" stroke="#1E4A40" stroke-width="2" />
        <rect x="-26" y="-30" width="52" height="7" rx="3.5" fill="#3A3A40" />
        <rect x="-22" y="-21" width="44" height="10" rx="3" fill="#F2E0B8" opacity="0.9" />
        <rect class="win" x="-19" y="-20" width="9" height="8" rx="2" />
        <rect class="win" x="-4.5" y="-20" width="9" height="8" rx="2" />
        <rect class="win" x="10" y="-20" width="9" height="8" rx="2" />
        <path d="M-26,-8 h52" stroke="#E8B23A" stroke-width="2" />
        <g class="wheel" transform="translate(-14 -1)"><circle r="5.5" /><path class="spokes" d="M-5.5,0 H5.5 M0,-5.5 V5.5" /></g>
        <g class="wheel" transform="translate(14 -1)"><circle r="5.5" /><path class="spokes" d="M-5.5,0 H5.5 M0,-5.5 V5.5" /></g>
      </g>
      <g :transform="engineTransform">
        <path class="headlight" d="M36,-14 L104,-28 L104,0 Z" />
        <path d="M30,-6 L43,5 L30,5 Z" fill="#3A3A40" />
        <rect x="-32" y="-7" width="68" height="5.5" rx="2.5" fill="#3A3A40" />
        <rect x="-6" y="-25" width="40" height="21" rx="9" fill="#C44536" stroke="#7E2F26" stroke-width="2" />
        <ellipse cx="10" cy="-21.5" rx="15" ry="3.4" fill="#ffffff" opacity="0.16" />
        <path d="M10,-25 v21 M22,-25 v21" stroke="#E8B23A" stroke-width="2" />
        <path d="M0,-25 a6,6 0 0 1 12,0 Z" fill="#E8B23A" />
        <rect x="24" y="-37" width="7" height="13" rx="2" fill="#3A3A40" />
        <rect x="22" y="-40" width="11" height="5" rx="2.5" fill="#3A3A40" />
        <rect x="-31" y="-37" width="27" height="33" rx="3" fill="#9E3528" stroke="#7E2F26" stroke-width="2" />
        <rect x="-34" y="-41" width="33" height="7" rx="3.5" fill="#3A3A40" />
        <rect class="win" x="-27" y="-32" width="15" height="12" rx="3" />
        <circle cx="35" cy="-16" r="4.2" fill="#E8B23A" stroke="#7E2F26" stroke-width="1.4" />
        <circle cx="35" cy="-16" r="2" fill="#FFF3C4" />
        <g class="wheel" transform="translate(-16 -4)"><circle r="8" /><path class="spokes" d="M-8,0 H8 M0,-8 V8" /></g>
        <g class="wheel" transform="translate(3 -2)"><circle r="6" /><path class="spokes" d="M-6,0 H6 M0,-6 V6" /></g>
        <g class="wheel" transform="translate(19 -1)"><circle r="5" /><path class="spokes" d="M-5,0 H5 M0,-5 V5" /></g>
        <path v-if="carriages >= 4" d="M-31,-40 h30 M-6,-27 h40" stroke="#F9D03F" stroke-width="2.5" stroke-linecap="round" />
      </g>
    </g>



    <!-- birds in the top sky -->
    <path v-for="(b, i) in deco.birds" :key="'bd' + i" class="bird" :style="{ animationDelay: -i * 4 + 's' }" :transform="`translate(${b.x} ${b.y})`" d="M0,0 Q4,-4 8,0 Q12,-4 16,0" />

    <!-- transient FX -->
    <g ref="fxG" class="fx" />
  </svg>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import RailStation from './RailStation.vue'
import { ALL_STATIONS } from './railway.js'
import { mulberry32 } from '../../shared/utils/rng.js'

const props = defineProps({
  world: { type: Object, required: true },
  night: { type: Number, default: 0 },
  calm: { type: Boolean, default: false },
  lite: { type: Boolean, default: false },
  completedCount: { type: Number, default: 0 },
})
defineEmits(['activate'])

const stationsById = Object.fromEntries(ALL_STATIONS.map((s) => [s.id, s]))
const stateOf = (i) => (i < props.completedCount ? 'completed' : i === props.completedCount ? 'active' : 'locked')
const nightMagic = computed(() => props.night > 0.6 && !props.calm && !props.lite)

// stations + train shrink with the shelf height so everything stays in frame
const sScale = computed(() => Math.max(0.6, Math.min(1, props.world.rowH / 185)))

const doneOffset = computed(() => {
  const i = Math.min(props.completedCount, props.world.stations.length) - 1
  if (i < 0) return 100
  return 100 - (props.world.stationLens[i] / props.world.totalLen) * 100
})

/* ── the train ── */
const carriages = computed(() => Math.floor(props.completedCount / 5))
const trainLen = ref(0)
const moving = ref(false)
const tf = (l) => {
  const p = props.world.pointAt(l)
  // Train ALWAYS faces right — no rotation, no flip, ever.
  const s = sScale.value
  return `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${s.toFixed(4)} ${s.toFixed(4)})`
}
const engineTransform = computed(() => tf(trainLen.value))
const carTransforms = computed(() =>
  Array.from({ length: carriages.value }, (_, k) => tf(Math.max(0, trainLen.value - (64 + 58 * k) * sScale.value))),
)

function placeTrain(idx) {
  trainLen.value = props.world.stationLens[Math.max(0, Math.min(idx, props.world.stationLens.length - 1))]
}

function rideTo(fromIdx, toIdx) {
  const a = props.world.stationLens[Math.max(0, Math.min(fromIdx, 19))]
  const b = props.world.stationLens[Math.max(0, Math.min(toIdx, 19))]
  if (props.calm) {
    trainLen.value = b
    return Promise.resolve()
  }
  moving.value = true
  const dur = Math.min(2600, 900 + Math.abs(b - a) * 1.2)
  return new Promise((done) => {
    const t0 = performance.now()
    let lastPuff = 0
    const frame = (now) => {
      const t = Math.min((now - t0) / dur, 1)
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      trainLen.value = a + (b - a) * e
      if (now - lastPuff > 160 && t < 0.9) {
        lastPuff = now
        puff()
      }
      if (t < 1) requestAnimationFrame(frame)
      else {
        moving.value = false
        done()
      }
    }
    requestAnimationFrame(frame)
  })
}

/* ── procedural scenery, per shelf (seeded → identical every visit) ── */
const deco = computed(() => {
  const { W, bands, riverX, stations, marginX, rowH } = props.world
  const rng = mulberry32(props.world.seed + 7)
  const clearOfStations = (x, band, m = 110) =>
    stations.every((s) => s.chapterIdx !== band.chapterIdx || Math.abs(s.x - x) > m)

  const hb = bands[0]
  // leafy trees instead of houses along the old town
  const histTrees = []
  for (let x = marginX * 0.5; x < W - marginX * 0.4; x += 95 + rng() * 70) {
    if (!clearOfStations(x, hb, 70)) continue
    histTrees.push({ x: Math.round(x), s: 0.9 + rng() * 0.55 })
  }
  // the Rizal Monument stands beside the FINAL station (20), just past the end
  // of the line — the journey's prize
  const endSt = stations[19]
  const rizal = {
    x: Math.min(W - 60, Math.max(60, Math.round(endSt.x + (endSt.x > W / 2 ? 135 : -135)))),
  }
  const lamps = []
  for (let x = marginX; x < W - marginX; x += 230 + rng() * 90) {
    lamps.push(Math.round(x))
  }

  const mb = bands[1]
  // two-layer CONNECTED skyline silhouette on every shelf (light back row +
  // dark front row): overlapping flat rooftops at varied heights, occasional
  // slanted roofs, dome bumps and antenna spikes — heights vary by chapter
  const FAR_CFG = [
    { backLo: 0.3, backHi: 0.48, frontLo: 0.18, frontHi: 0.34, dome: 0.14 }, // historic (domes!)
    { backLo: 0.42, backHi: 0.72, frontLo: 0.26, frontHi: 0.5, dome: 0.03 }, // metro towers
    { backLo: 0.2, backHi: 0.34, frontLo: 0.12, frontHi: 0.24, dome: 0.06 }, // provincial town
    { backLo: 0.36, backHi: 0.62, frontLo: 0.22, frontHi: 0.42, dome: 0.04 }, // future
  ]
  function skylineLayer(gy, lo, hi, antP, domeP) {
    let d = `M0,${gy}`
    let x = 0
    const ants = []
    while (x < W) {
      const w = 46 + rng() * 72
      const h = rowH * (lo + rng() * (hi - lo))
      const roll = rng()
      if (roll < domeP) {
        // domed top
        d += ` L${Math.round(x)},${Math.round(gy - h)} q${Math.round(w / 2)},${-Math.round(rowH * 0.1)} ${Math.round(w)},0`
      } else if (roll < domeP + 0.16) {
        // slanted roof
        const s = (rng() - 0.5) * rowH * 0.14
        d += ` L${Math.round(x)},${Math.round(gy - h)} L${Math.round(x + w)},${Math.round(gy - h - s)}`
      } else {
        // flat rooftop (the default city block)
        d += ` L${Math.round(x)},${Math.round(gy - h)} L${Math.round(x + w)},${Math.round(gy - h)}`
        if (rng() < antP) ants.push({ x: Math.round(x + w * (0.25 + rng() * 0.5)), y: Math.round(gy - h), h: Math.round(8 + rng() * 11) })
      }
      x += w
    }
    d += ` L${W},${gy} Z`
    return { d, ants }
  }
  const skylines = bands.map((b, ci) => {
    const cfg = FAR_CFG[ci]
    const back = skylineLayer(b.groundY, cfg.backLo, cfg.backHi, 0.22, cfg.dome)
    const front = skylineLayer(b.groundY, cfg.frontLo, cfg.frontHi, 0.16, cfg.dome * 0.5)
    return { back: back.d, backAnts: back.ants, front: front.d, frontAnts: front.ants }
  })
  // only ONE building stands in front of the skyline — the PEECH tower
  // (the old tower row and the ARAL+ building are retired; the shadow
  // silhouette carries the rest of the city)
  const cands = []
  for (let x = 40; x < W - 40; x += 70 + rng() * 46) {
    if (!clearOfStations(x, mb, 92)) continue
    cands.push({
      x: Math.round(x),
      w: Math.round(46 + rng() * 16),
      h: Math.round(rowH * 0.52 + rng() * rowH * 0.16),
      far: false,
      kind: 'slab',
      tank: false,
      wins: 6,
    })
  }
  const peechTower = cands.length
    ? cands.reduce((a, b) => (Math.abs(a.x - W * 0.72) < Math.abs(b.x - W * 0.72) ? a : b))
    : null
  const towers = peechTower ? [peechTower] : []
  const billboards = peechTower
    ? [{ x: peechTower.x, y: Math.round(mb.groundY - peechTower.h - 26), txt: 'PEECH' }]
    : []
  // pocket parks tucked into gaps between the towers
  const parks = []
  for (const f of [0.14, 0.38, 0.6, 0.86]) {
    const x = Math.round(W * f)
    if (!clearOfStations(x, mb, 84)) continue
    if (towers.some((t) => !t.far && Math.abs(t.x - x) < 64)) continue
    if (parks.some((p) => Math.abs(p.x - x) < 130)) continue
    parks.push({
      x,
      w: 34 + rng() * 14,
      trees: [
        { dx: -18 - rng() * 6, r: 8 + rng() * 3 },
        { dx: 16 + rng() * 6, r: 9 + rng() * 3 },
      ],
    })
  }

  const nb = bands[2]
  // far hill row gives the wilderness depth
  let natureFar = `M0,${nb.groundY}`
  for (let x = 0; x < W + 80; x += 110 + rng() * 80) {
    natureFar += ` Q${Math.round(x + 55)},${Math.round(nb.groundY - rowH * 0.42 - rng() * rowH * 0.14)} ${Math.round(x + 120)},${nb.groundY}`
  }
  natureFar += ` Z`
  const fireflies = Array.from({ length: 8 }, () => ({
    x: Math.round(rng() * W),
    y: Math.round(nb.groundY - 14 - rng() * rowH * 0.5),
    d: 3 + rng() * 4,
  }))
  // daytime wonders: terraced hill · Chocolate Hills · palms · river+waterfall
  const natureSpot = (fracs, m = 95) => {
    for (const f of fracs) {
      const x = Math.round(W * f)
      if (clearOfStations(x, nb, m)) return x
    }
    return null
  }
  const terraceX = natureSpot([0.18, 0.3, 0.66, 0.82], 110)
  const terrace = terraceX != null ? { x: terraceX } : null
  const chocoBase = natureSpot([0.52, 0.4, 0.72, 0.26], 80)
  const chocoHills = chocoBase != null
    ? [-1, 0, 1].map((k) => ({ x: chocoBase + k * 34, r: 17 + (k === 0 ? 7 : rng() * 4) }))
    : []
  const palms = []
  for (let x = marginX * 0.5; x < W - marginX * 0.4; x += 150 + rng() * 130) {
    if (!clearOfStations(x, nb, 80)) continue
    if (terraceX != null && Math.abs(x - terraceX) < 95) continue
    if (chocoBase != null && Math.abs(x - chocoBase) < 80) continue
    palms.push({ x: Math.round(x), s: 0.9 + rng() * 0.5 })
  }
  const river = clearOfStations(riverX, nb, 60) ? { x: riverX } : null
  // the rail meets the water at street level → a little truss bridge carries it
  const bridge = river ? { x: riverX, y: nb.trackY, angle: 0 } : null

  const fb = bands[3]
  // trees instead of neon spires (the monument plaza stays clear)
  const futTrees = []
  for (let x = 44; x < W - 44; x += 100 + rng() * 70) {
    if (!clearOfStations(x, fb, 80)) continue
    if (Math.abs(x - rizal.x) < 110) continue
    futTrees.push({ x: Math.round(x), s: 0.9 + rng() * 0.5 })
  }
  const rings = Array.from({ length: 3 }, (_, i) => ({
    x: Math.round(W * (0.2 + i * 0.3)),
    y: Math.round(fb.groundY - rowH * 0.78 - rng() * rowH * 0.06),
    r: 9 + rng() * 7,
  }))

  const pebblesByBand = bands.map((b) =>
    Array.from({ length: Math.round(W / 160) }, () => ({
      x: Math.round(rng() * W),
      y: Math.round(b.groundY + 6 + rng() * ((b.chapterIdx === 0 ? props.world.H : b.y1) - b.groundY - 10)),
      r: 1.4 + rng() * 2,
    })),
  )
  // clouds drift ONLY across the very top sky band
  const skyClouds = Array.from({ length: 3 }, (_, i) => ({
    x: Math.round((i / 3) * W + rng() * (W / 4)),
    y: Math.round(props.world.H * 0.028 + rng() * props.world.H * 0.03),
    r: 22 + rng() * 16,
    dur: 30 + rng() * 22,
    delay: -rng() * 30,
  }))
  const birds = Array.from({ length: 2 }, (_, i) => ({
    x: Math.round(W * (0.25 + i * 0.4) + rng() * 120),
    y: Math.round(props.world.H * 0.035 + rng() * props.world.H * 0.025),
  }))

  // gantries greet each shelf at its entrance
  const gantries = bands.slice(1).map((b) => ({
    x: b.dir === 1 ? marginX * 0.9 : W - marginX * 0.9,
    y: b.trackY + 4,
    name: b.name,
  }))

  return { histTrees, futTrees, rizal, lamps, towers, skylines, billboards, parks, fireflies, terrace, chocoHills, palms, river, bridge, rings, pebblesByBand, skyClouds, birds, gantries }
})

/* ── transient FX ── */
const fxG = ref(null)
const stRefs = ref([])
const SVG_NS = 'http://www.w3.org/2000/svg'
function el(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag)
  for (const k in attrs) n.setAttribute(k, String(attrs[k]))
  if (parent) parent.appendChild(n)
  return n
}

function puff() {
  const fx = fxG.value
  if (!fx) return
  const p = props.world.pointAt(trainLen.value)
  const s = sScale.value
  const c = el('circle', { cx: p.x - 14 * s, cy: p.y - 40 * s, r: (3.5 + Math.random() * 2.5) * s, fill: '#E8EDF2', opacity: 0.7 }, fx)
  c.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 0.65 },
      { transform: `translate(${(-12 - Math.random() * 14) * s}px, ${(-20 - Math.random() * 12) * s}px) scale(2)`, opacity: 0 },
    ],
    { duration: 900, easing: 'ease-out' },
  ).onfinish = () => c.remove()
}

function playArrive(stationIdx, xpGained) {
  const fx = fxG.value
  const s = props.world.stations[stationIdx]
  if (!fx || !s) return
  const t = el('text', { x: s.x, y: s.y - 74 * sScale.value, 'text-anchor': 'middle', class: 'fx-xp' }, fx)
  t.textContent = `+${xpGained} XP`
  t.animate(
    [
      { transform: 'translateY(8px)', opacity: 0 },
      { transform: 'translateY(-8px)', opacity: 1, offset: 0.25 },
      { transform: 'translateY(-36px)', opacity: 0 },
    ],
    { duration: 1300, easing: 'ease-out' },
  ).onfinish = () => t.remove()
  if (props.calm) return
  const colors = ['#F9D03F', '#F4C542', '#E8543F', '#6BCBFF', '#80ED99']
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2
    const r = 20 + Math.random() * 34
    const c = el('rect', { x: s.x - 3, y: s.y - 34, width: 5.5, height: 5.5, rx: 1.4, fill: colors[i % colors.length] }, fx)
    c.animate(
      [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.7 + 26}px) rotate(${Math.random() * 320}deg)`, opacity: 0 },
      ],
      { duration: 750 + Math.random() * 350, easing: 'cubic-bezier(.2,.6,.4,1)' },
    ).onfinish = () => c.remove()
  }
}

function focusStation(i) {
  stRefs.value[i]?.$el?.focus?.()
}
function wiggleStation(i) {
  const root = stRefs.value[i]?.$el
  if (!root) return
  root.classList.remove('wiggle')
  void root.getBoundingClientRect()
  root.classList.add('wiggle')
}

watch(() => props.world, () => placeTrain(Math.min(props.completedCount, 19)), { immediate: true })

defineExpose({ placeTrain, rideTo, playArrive, focusStation, wiggleStation })
</script>

<style scoped>
.rw { display: block; width: 100%; height: 100%; pointer-events: none; user-select: none; }

.win { fill: color-mix(in srgb, var(--rw-glow) calc(var(--rw-night, 0) * 100%), #4A5A6E); opacity: calc(0.5 + var(--rw-night, 0) * 0.45); }
.win--neon { fill: var(--rw-neon) !important; opacity: calc(0.35 + var(--rw-night, 0) * 0.6) !important; }
.lamp { fill: var(--rw-glow); opacity: calc(0.35 + var(--rw-night, 0) * 0.65); }

/* side-view railway: dark rail bar with bolt dots, brown sleeper blocks
   hanging beneath, and a thin base rail along their feet */
.tk-sleepers { fill: none; stroke-width: 8.5; stroke-linecap: butt;
  stroke: color-mix(in srgb, var(--rw-tie) 82%, #2e1f10); stroke-dasharray: 7 31; transform: translateY(4.5px); }
.tk-railbar { fill: none; stroke-width: 6; stroke-linecap: round;
  stroke: color-mix(in srgb, var(--rw-rail) 35%, #23262b); }
.tk-bolts { fill: none; stroke-width: 3; stroke-linecap: round;
  stroke: color-mix(in srgb, var(--rw-rail) 75%, #d6dbe2); stroke-dasharray: 0.1 37.9; stroke-dashoffset: -3.4; }
.tk-base { fill: none; stroke-width: 2; stroke-linecap: round;
  stroke: color-mix(in srgb, var(--rw-rail) 35%, #23262b); transform: translateY(9.5px); }
.tk-done { fill: none; stroke: var(--rw-glow); stroke-width: 2.6; stroke-linecap: round;
  stroke-dasharray: 100; }
.rw:not(.calm) .tk-done { transition: stroke-dashoffset 0.8s cubic-bezier(0.34, 1.06, 0.5, 1); }

.billboard { fill: rgba(20, 30, 46, 0.85); stroke: var(--rw-neon); stroke-width: 1.5; }
.bb-txt { font-size: 12px; font-weight: 800; fill: var(--rw-neon); letter-spacing: 1.6px; opacity: calc(0.55 + var(--rw-night, 0) * 0.45); }
.rw:not(.calm) .bb-txt { animation: rwFlicker 5s steps(1) infinite; }
@keyframes rwFlicker { 0%, 92%, 100% { opacity: calc(0.55 + var(--rw-night, 0) * 0.45); } 94% { opacity: 0.25; } 96% { opacity: calc(0.55 + var(--rw-night, 0) * 0.45); } }

.gantry-txt { font-size: 14px; font-weight: 800; fill: #fff; letter-spacing: 0.6px; }

.cloud { opacity: 0.4; }
.rw:not(.calm) .cloud { animation: rwDrift ease-in-out infinite alternate; }
@keyframes rwDrift { from { transform: translateX(-30px); } to { transform: translateX(30px); } }
.bird { fill: none; stroke: rgba(30, 40, 50, 0.65); stroke-width: 2.2; stroke-linecap: round; }
.rw:not(.calm) .bird { animation: rwSoar 16s ease-in-out infinite alternate; }
@keyframes rwSoar { from { translate: 0 0; } to { translate: 110px -18px; } }

.ffly { fill: var(--rw-glow); }
.rw:not(.calm) .ffly { animation: rwFfly ease-in-out infinite; }
@keyframes rwFfly { 0%, 100% { opacity: 0.1; transform: translate(0, 0); } 40% { opacity: 0.95; transform: translate(6px, -8px); } 75% { opacity: 0.4; transform: translate(-5px, -12px); } }
.beacon { fill: var(--rw-neon); }
.rw:not(.calm) .beacon { animation: rwBeacon 2s ease-in-out infinite; }
.aircraft { fill: #FF5A5F; }
.rw:not(.calm) .aircraft { animation: rwBeacon 1.4s ease-in-out infinite; }
@keyframes rwBeacon { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
.neon-ring { fill: none; stroke: var(--rw-neon); stroke-width: 2; opacity: 0.3; transform-box: fill-box; transform-origin: center; }
.rw:not(.calm) .neon-ring { animation: rwRing 4s ease-out infinite; }
@keyframes rwRing { 0% { transform: scale(0.7); opacity: 0.5; } 100% { transform: scale(1.5); opacity: 0; } }

/* two-layer city silhouette — a light haze row behind and a SHADOW row in
   front: both are sky-tinted shades (no black cutouts), sinking into navy at night */
.rw { --sky-back-c: color-mix(in srgb, #0d1322 calc(var(--rw-night, 0) * 55%), color-mix(in srgb, #8a8e96 60%, var(--rw-skyC)));
      --sky-front-c: color-mix(in srgb, #0d1322 calc(var(--rw-night, 0) * 55%), color-mix(in srgb, #5b6271 68%, var(--rw-skyC))); }
.sky-back { fill: var(--sky-back-c); }
.sky-back-ant { stroke: var(--sky-back-c); stroke-width: 2.4; stroke-linecap: round; }
.sky-front { fill: var(--sky-front-c); }
.sky-front-ant { stroke: var(--sky-front-c); stroke-width: 2.4; stroke-linecap: round; }

.terrace-step { fill: none; stroke: var(--rw-foliageHi); stroke-width: 4; stroke-linecap: round; opacity: 0.8; }
.foam { fill: none; stroke: var(--rw-waterFoam); stroke-width: 2.4; stroke-linecap: round; opacity: 0.7; }

.rw-flag { transform-box: fill-box; transform-origin: 0% 50%; }
.rw:not(.calm) .rw-flag { animation: rwWave 3.2s ease-in-out infinite; }
@keyframes rwWave { 0%, 100% { transform: skewY(0) scaleX(1); } 50% { transform: skewY(-3deg) scaleX(0.95); } }

.train .wheel { transform-box: fill-box; transform-origin: center; }
.train .wheel circle { fill: #2B2B30; stroke: #55606E; stroke-width: 2.2; }
.train .wheel .spokes { stroke: #707A88; stroke-width: 1.8; }
.train.moving .wheel { animation: rwWheel 0.45s linear infinite; }
@keyframes rwWheel { to { transform: rotate(360deg); } }
.headlight { fill: var(--rw-glow); opacity: calc(var(--rw-night, 0) * 0.3); }

.fx :deep(.fx-xp), .fx .fx-xp { font-size: 19px; font-weight: 800; fill: #fff; stroke: rgba(20, 30, 8, 0.65); stroke-width: 3.5; paint-order: stroke; }
</style>
