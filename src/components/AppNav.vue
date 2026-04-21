<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useWishlist } from '../composables/useWishlist'

const route = useRoute()
const { count } = useWishlist()

const links = [
  { to: '/', label: '首页' },
  { to: '/destinations', label: '目的地' },
  { to: '/planner', label: '行程规划' },
  { to: '/bookings', label: '我的收藏' },
  { to: '/about', label: '关于' },
]

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const wishHint = computed(() => (count.value > 0 ? String(count.value) : ''))
</script>

<template>
  <header class="nav-wrap">
    <nav class="nav" aria-label="主导航">
      <RouterLink to="/" class="logo">
        <span class="logo-mark" aria-hidden="true" />
        <span class="logo-text">云途</span>
        <span class="logo-sub">Yuntu</span>
      </RouterLink>

      <ul class="nav-links">
        <li v-for="link in links" :key="link.to">
          <RouterLink
            :to="link.to"
            class="nav-link"
            :class="{ active: isActive(link.to) }"
          >
            {{ link.label }}
            <span
              v-if="link.to === '/bookings' && wishHint"
              class="pill"
              aria-label="收藏数量"
            >{{ wishHint }}</span>
          </RouterLink>
        </li>
      </ul>

      <RouterLink to="/destinations" class="nav-cta btn btn-primary">
        探索路线
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.nav-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  padding: 0.75rem 1rem;
  pointer-events: none;
}

.nav {
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.55rem 1rem 0.55rem 0.85rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid var(--color-border);
  box-shadow: 0 8px 32px rgba(20, 35, 42, 0.08);
  backdrop-filter: blur(14px);
  pointer-events: auto;
}

.logo {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
  text-decoration: none;
  color: var(--color-text);
  margin-right: auto;
  flex-shrink: 0;
}

.logo:hover {
  text-decoration: none;
  opacity: 0.92;
}

.logo-mark {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-accent), #3aa8a8);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.logo-text {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.15rem;
}

.logo-sub {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-muted);
}

.nav-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.15rem;
  flex-wrap: wrap;
  justify-content: center;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-muted);
  text-decoration: none;
  transition: color 0.15s ease, background 0.15s ease;
}

.nav-link:hover {
  color: var(--color-text);
  background: rgba(13, 107, 107, 0.06);
  text-decoration: none;
}

.nav-link.active {
  color: var(--color-accent);
  background: var(--color-accent-soft);
}

.pill {
  min-width: 1.1rem;
  height: 1.1rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--color-warm);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.nav-cta {
  flex-shrink: 0;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  text-decoration: none;
}

.nav-cta:hover {
  text-decoration: none;
}

@media (max-width: 860px) {
  .nav {
    flex-wrap: wrap;
    border-radius: var(--radius-md);
    justify-content: center;
  }

  .logo {
    width: 100%;
    justify-content: center;
    margin-right: 0;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: center;
  }

  .nav-cta {
    order: 2;
  }
}
</style>
