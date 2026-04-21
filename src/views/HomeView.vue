<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import DestinationCard from '../components/DestinationCard.vue'
import { destinations } from '../data/destinations'

const featured = computed(() => destinations.slice(0, 3))

const stats = [
  { value: '120+', label: '精选路线' },
  { value: '48h', label: '平均响应' },
  { value: '4.9', label: '用户评分' },
]
</script>

<template>
  <div class="home">
    <section class="hero card">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">智能行程 · 真实口碑 · 一站比价</p>
          <h1 class="hero-title">
            把下一段旅程，
            <span class="accent">交给云途</span>
          </h1>
          <div class="hero-actions">
            <RouterLink to="/destinations" class="btn btn-primary">浏览目的地</RouterLink>
            <RouterLink to="/planner" class="btn btn-ghost">打开行程规划</RouterLink>
          </div>
          <ul class="stats">
            <li v-for="s in stats" :key="s.label">
              <strong>{{ s.value }}</strong>
              <span>{{ s.label }}</span>
            </li>
          </ul>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="blob" />
          <div class="floating-card">
            <span class="fc-label">本季热门</span>
            <span class="fc-place">丽江 · 雪山古城</span>
            <span class="fc-meta">含机票酒店 · 可改期</span>
          </div>
        </div>
      </div>
    </section>

    <section class="featured">
      <h2 class="section-title">精选目的地</h2>
      <p class="section-lead">
        卡片组件复用详情与列表，收藏状态写入 localStorage，刷新不丢失。
      </p>
      <div class="grid">
        <DestinationCard
          v-for="d in featured"
          :key="d.id"
          :destination="d"
        />
      </div>
      <div class="more">
        <RouterLink to="/destinations" class="btn btn-warm">查看全部目的地</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.hero {
  padding: clamp(1.5rem, 4vw, 2.75rem);
  border: none;
  background: linear-gradient(135deg, #ffffff 0%, #eef8f8 45%, #fff8f4 100%);
  box-shadow: var(--shadow-md);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 2rem;
  align-items: center;
}

@media (max-width: 820px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
}

.eyebrow {
  margin: 0 0 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-accent);
}

.hero-title {
  font-size: clamp(2rem, 4.5vw, 2.75rem);
  margin-bottom: 1.25rem;
}

.accent {
  color: var(--color-accent);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1.5rem;
}

.hero-actions a {
  text-decoration: none;
}

.hero-actions a:hover {
  text-decoration: none;
}

.stats {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem 2rem;
}

.stats li {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stats strong {
  font-family: var(--font-display);
  font-size: 1.35rem;
  color: var(--color-text);
}

.stats span {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.hero-visual {
  position: relative;
  min-height: 220px;
}

.blob {
  position: absolute;
  inset: 10% 5%;
  border-radius: 40% 60% 55% 45% / 45% 40% 60% 55%;
  background: linear-gradient(145deg, rgba(13, 107, 107, 0.25), rgba(196, 92, 58, 0.15));
  filter: blur(0);
}

.floating-card {
  position: relative;
  margin-left: auto;
  max-width: 240px;
  padding: 1.1rem 1.2rem;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.fc-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--color-warm);
  text-transform: uppercase;
}

.fc-place {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.05rem;
}

.fc-meta {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.featured .grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.more {
  margin-top: 1.75rem;
  text-align: center;
}

.more a {
  text-decoration: none;
}

.more a:hover {
  text-decoration: none;
}
</style>
