<script setup>
import { computed } from 'vue'

const props = defineProps({
  lat: {
    type: Number,
    required: true,
  },
  lng: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    default: '',
  },
  zoom: {
    type: Number,
    default: 12,
  },
  height: {
    type: String,
    default: '300px',
  },
  waypoints: {
    type: Array,
    default: () => [],
  },
})

const staticMapUrl = computed(() => {
  const { lat, lng, zoom, waypoints } = props

  if (waypoints.length > 1) {
    const markers = waypoints.map((wp, i) => {
      const color = i === 0 ? '0d6b6b' : i === waypoints.length - 1 ? 'c45c3a' : '6b9e9e'
      return `lonlat:${wp.lng},${wp.lat};type:pin;color:${color};size:small;text:${i + 1}`
    }).join('|')

    const path = waypoints.map(wp => `${wp.lng},${wp.lat}`).join('|')

    return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=800&height=400&marker=${encodeURIComponent(markers)}&path=strokeWidth:4;strokeColor:0d6b6b;strokeOpacity:0.8;${path}&apiKey=demo`
  }

  return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=800&height=400&center=lonlat:${lng},${lat}&zoom=${zoom}&marker=lonlat:${lng},${lat};type:pin;color:0d6b6b;size:medium&apiKey=demo`
})

const openStreetMapUrl = computed(() => {
  return `https://www.openstreetmap.org/?mlat=${props.lat}&mlon=${props.lng}#map=${props.zoom}/${props.lat}/${props.lng}`
})

const mapTiles = computed(() => {
  const { lat, lng, zoom } = props
  const n = Math.pow(2, zoom)
  const xtile = Math.floor((lng + 180) / 360 * n)
  const latRad = lat * Math.PI / 180
  const ytile = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n)

  return {
    tile: `https://tile.openstreetmap.org/${zoom}/${xtile}/${ytile}.png`,
    attribution: '© OpenStreetMap contributors',
  }
})
</script>

<template>
  <div class="map-container" :style="{ height }">
    <a
      :href="openStreetMapUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="map-link"
    >
      <div class="map-placeholder">
        <div class="map-tile" v-if="waypoints.length > 0">
          <div class="route-visual">
            <svg class="route-svg" viewBox="0 0 400 200">
              <defs>
                <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style="stop-color:#0d6b6b;stop-opacity:1" />
                  <stop offset="100%" style="stop-color:#c45c3a;stop-opacity:1" />
                </linearGradient>
              </defs>
              <path
                v-if="waypoints.length > 1"
                :d="routePath"
                fill="none"
                stroke="url(#routeGradient)"
                stroke-width="3"
                stroke-linecap="round"
              />
              <g v-for="(wp, i) in waypoints" :key="i" :transform="getMarkerTransform(i)">
                <circle
                  r="10"
                  :fill="i === 0 ? '#0d6b6b' : i === waypoints.length - 1 ? '#c45c3a' : '#6b9e9e'"
                />
                <text
                  text-anchor="middle"
                  dy="4"
                  fill="#fff"
                  font-size="10"
                  font-weight="bold"
                >{{ i + 1 }}</text>
              </g>
            </svg>
            <div class="route-info">
              <div class="route-stops">
                <div v-for="(wp, i) in waypoints" :key="i" class="route-stop">
                  <span
                    class="stop-dot"
                    :style="{ backgroundColor: i === 0 ? '#0d6b6b' : i === waypoints.length - 1 ? '#c45c3a' : '#6b9e9e' }"
                  >{{ i + 1 }}</span>
                  <span class="stop-name">{{ wp.name }}</span>
                </div>
              </div>
              <div class="route-meta">
                <span>共 {{ waypoints.length }} 个目的地</span>
              </div>
            </div>
          </div>
          <div v-else class="map-content">
            <div class="map-marker">
              <div class="pin">📍</div>
            </div>
            <div class="map-info">
              <h4 v-if="name">{{ name }}</h4>
              <p class="coords">坐标: {{ lat.toFixed(4) }}, {{ lng.toFixed(4) }}</p>
              <p class="map-hint">点击查看 OpenStreetMap 详细地图</p>
            </div>
          </div>
        </div>
        <div class="map-attribution">
          <span>地图数据: OpenStreetMap</span>
        </div>
      </div>
    </a>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const routePath = computed(() => {
  if (props.waypoints.length < 2) return ''

  const points = props.waypoints.map((_, i) => {
    const spacing = 380 / (props.waypoints.length - 1 || 1)
    const x = 20 + i * spacing
    const y = 60 + Math.sin(i * 0.8) * 30 + (i % 2 === 0 ? 10 : 0)
    return { x, y }
  })

  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const cpX = (prev.x + curr.x) / 2
    path += ` Q ${prev.x + (curr.x - prev.x) * 0.3} ${prev.y + 20}, ${cpX} ${(prev.y + curr.y) / 2 + 15}`
    path += ` T ${curr.x} ${curr.y}`
  }
  return path
})

function getMarkerTransform(index) {
  const spacing = 380 / (props.waypoints.length - 1 || 1)
  const x = 20 + index * spacing
  const y = 60 + Math.sin(index * 0.8) * 30 + (index % 2 === 0 ? 10 : 0)
  return `translate(${x}, ${y})`
}
</script>

<style scoped>
.map-container {
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #e8f0f0;
}

.map-link {
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.map-link:hover {
  text-decoration: none;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e6f3f3 0%, #f0f5f5 50%, #e8f0e8 100%);
  position: relative;
  overflow: hidden;
}

.map-placeholder::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(13, 107, 107, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(13, 107, 107, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.6;
}

.map-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
  z-index: 1;
}

.map-marker {
  margin-bottom: 1rem;
}

.pin {
  font-size: 3rem;
  filter: drop-shadow(0 4px 8px rgba(13, 107, 107, 0.3));
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.map-info {
  text-align: center;
}

.map-info h4 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: var(--color-accent);
}

.coords {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin: 0 0 0.75rem;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.map-hint {
  font-size: 0.8rem;
  color: var(--color-muted);
  margin: 0;
  opacity: 0.8;
}

.map-tile {
  flex: 1;
  display: flex;
  padding: 1.5rem;
  position: relative;
  z-index: 1;
}

.route-visual {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-right: 1.5rem;
  border-right: 1px dashed rgba(13, 107, 107, 0.2);
}

.route-svg {
  width: 100%;
  height: 140px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 10px;
}

.route-info {
  flex: 0 0 200px;
  padding-left: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.route-stops {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.route-stop {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
}

.stop-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.75rem;
  font-weight: bold;
  flex-shrink: 0;
}

.stop-name {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text);
}

.route-meta {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px dashed rgba(13, 107, 107, 0.2);
}

.route-meta span {
  font-size: 0.85rem;
  color: var(--color-accent);
  font-weight: 600;
}

.map-attribution {
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.7);
  font-size: 0.7rem;
  color: var(--color-muted);
  text-align: center;
  border-top: 1px solid var(--color-border);
}

.map-container:hover .map-placeholder {
  background: linear-gradient(135deg, #d4e8e8 0%, #e0ebeb 50%, #d8e8d8 100%);
}

.map-container:hover .pin {
  animation-play-state: paused;
}

@media (max-width: 768px) {
  .map-tile {
    flex-direction: column;
  }

  .route-visual {
    padding-right: 0;
    border-right: none;
    border-bottom: 1px dashed rgba(13, 107, 107, 0.2);
    padding-bottom: 1rem;
  }

  .route-info {
    padding-left: 0;
    padding-top: 1rem;
    flex: none;
  }
}
</style>
