<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { getDestinationBySlug } from '../data/destinations'
import { useWishlist } from '../composables/useWishlist'
import { useTripPlanner } from '../composables/useTripPlanner'
import { useCart } from '../composables/useCart'
import MapView from '../components/MapView.vue'

const route = useRoute()
const router = useRouter()

const dest = computed(() => getDestinationBySlug(route.params.slug))

const { has, toggle } = useWishlist()
const { totalDays, addToDay } = useTripPlanner()
const { isInCart, addToCart, getQuantity, updateQuantity } = useCart()

const showAdded = ref(false)

const plannerDay = computed({
  get: () => String(route.query.day ?? '1'),
  set: (v) => {
    router.replace({ query: { ...route.query, day: String(v) } })
  },
})

function addToPlanner() {
  if (!dest.value) return
  const day = Number(plannerDay.value) || 1
  addToDay(dest.value.id, day)
}

function handleAddToCart(delta = 1) {
  if (!dest.value) return
  const destId = dest.value.id
  const currentQty = getQuantity(destId)

  if (delta > 0) {
    if (currentQty === 0) {
      addToCart(destId, 1)
    } else {
      const newQty = Math.min(10, currentQty + delta)
      updateQuantity(destId, newQty)
    }
  } else if (delta < 0) {
    if (currentQty > 0) {
      const newQty = Math.max(1, currentQty + delta)
      updateQuantity(destId, newQty)
    }
  }

  showAdded.value = true
  setTimeout(() => {
    showAdded.value = false
  }, 1500)
}
</script>

<template>
  <div v-if="!dest" class="missing card">
    <h1>未找到该目的地</h1>
    <p>链接可能已失效，请从列表重新选择。</p>
    <RouterLink to="/destinations" class="btn btn-primary">返回目的地</RouterLink>
  </div>

  <article v-else class="detail">
    <div class="hero card">
      <div class="hero-img">
        <img :src="dest.image" :alt="`${dest.name}代表图`" width="1200" height="640" />
        <div class="hero-overlay" />
        <div class="hero-text">
          <RouterLink to="/destinations" class="back">← 全部目的地</RouterLink>
          <h1>{{ dest.name }}</h1>
          <p class="tagline">{{ dest.tagline }}</p>
        </div>
      </div>
      <div class="hero-side">
        <div class="price-box">
          <span class="label">套餐起价</span>
          <span class="amount">¥{{ dest.priceFrom }}</span>
          <span class="sub">含 {{ dest.nights }} 晚 · 可升级酒店</span>
        </div>
        <div class="actions">
          <button
            type="button"
            class="btn btn-ghost full"
            :class="{ active: has(dest.id) }"
            @click="toggle(dest.id)"
          >
            {{ has(dest.id) ? '已收藏' : '加入收藏' }}
          </button>

          <div class="cart-section" :class="{ added: isInCart(dest.id) }">
            <div class="cart-row">
              <span class="cart-label">加入意向单</span>
              <div class="cart-controls">
                <button
                  v-if="isInCart(dest.id)"
                  type="button"
                  class="mini-btn"
                  @click="handleAddToCart(-1)"
                >
                  −
                </button>
                <span v-if="isInCart(dest.id)" class="cart-qty">
                  {{ getQuantity(dest.id) }} 人
                </span>
                <button
                  type="button"
                  class="mini-btn"
                  @click="handleAddToCart(1)"
                >
                  +
                </button>
              </div>
            </div>
            <Transition name="fade">
              <div v-if="showAdded" class="added-toast">
                ✓ 已加入意向单
              </div>
            </Transition>
          </div>

          <div class="planner-row">
            <label class="day-label" for="day-select">加入行程第</label>
            <select id="day-select" v-model="plannerDay" class="day-select">
              <option v-for="d in totalDays" :key="d" :value="String(d)">
                第 {{ d }} 天
              </option>
            </select>
            <button type="button" class="btn btn-primary" @click="addToPlanner">
              加入规划
            </button>
          </div>
        </div>
      </div>
    </div>

    <section class="map-section card">
      <h2 class="section-title">位置地图</h2>
      <p class="section-lead">查看 {{ dest.name }} 的地理位置，点击地图可在 OpenStreetMap 中查看详细信息。</p>
      <MapView
        :lat="dest.lat"
        :lng="dest.lng"
        :name="dest.name"
        :zoom="11"
        height="320px"
      />
    </section>

    <div class="two-col">
      <section class="card block">
        <h2>行程亮点</h2>
        <ul class="highlights">
          <li v-for="h in dest.highlights" :key="h">{{ h }}</li>
        </ul>
        <h2>目的地介绍</h2>
        <p class="prose">{{ dest.description }}</p>
      </section>
      <aside class="card block aside">
        <h3>出行贴士</h3>
        <ul class="tips">
          <li>旺季建议提前 2–3 周锁定机票与核心景区票。</li>
          <li>在行程规划页可查看按天拆分的目的地，并支持调整或清空。</li>
          <li>所有价格为演示数据，不代表真实报价。</li>
        </ul>
        <RouterLink to="/planner" class="btn btn-warm full-link">打开我的行程表</RouterLink>
        <RouterLink to="/cart" class="btn btn-ghost full-link" style="margin-top: 0.5rem;">
          查看意向单
        </RouterLink>
      </aside>
    </div>
  </article>
</template>

<style scoped>
.missing {
  padding: 2rem;
  text-align: center;
}

.missing h1 {
  margin-bottom: 0.5rem;
}

.missing p {
  color: var(--color-muted);
  margin-bottom: 1.25rem;
}

.missing a {
  text-decoration: none;
}

.detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 0;
  padding: 0;
  overflow: hidden;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
  }
}

.hero-img {
  position: relative;
  min-height: 280px;
}

.hero-img img {
  width: 100%;
  height: 100%;
  min-height: 280px;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(20, 35, 42, 0.55), transparent 60%),
    linear-gradient(to top, rgba(20, 35, 42, 0.65), transparent 45%);
}

.hero-text {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 1.5rem 1.25rem;
  color: #fff;
}

.back {
  display: inline-block;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
}

.back:hover {
  text-decoration: underline;
}

.hero-text h1 {
  font-size: clamp(1.75rem, 4vw, 2.35rem);
  margin-bottom: 0.25rem;
}

.tagline {
  margin: 0;
  opacity: 0.95;
  font-size: 1rem;
}

.hero-side {
  padding: 1.5rem 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  justify-content: center;
  background: linear-gradient(180deg, #fff, #f6fafb);
}

.price-box .label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--color-muted);
  text-transform: uppercase;
}

.amount {
  display: block;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-accent);
}

.sub {
  font-size: 0.85rem;
  color: var(--color-muted);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.full {
  width: 100%;
}

.btn.active {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.planner-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.day-label {
  font-size: 0.88rem;
  color: var(--color-muted);
}

.day-select {
  font: inherit;
  padding: 0.45rem 0.65rem;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: #fff;
}

.two-col {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 820px) {
  .two-col {
    grid-template-columns: 1fr;
  }
}

.block {
  padding: 1.35rem 1.5rem;
}

.block h2,
.block h3 {
  font-size: 1.15rem;
  margin-top: 1rem;
  margin-bottom: 0.65rem;
}

.block h2:first-child,
.block h3:first-child {
  margin-top: 0;
}

.highlights {
  margin: 0 0 1rem;
  padding-left: 1.15rem;
  color: var(--color-text);
}

.highlights li {
  margin-bottom: 0.35rem;
}

.prose {
  margin: 0;
  color: var(--color-muted);
  line-height: 1.65;
}

.tips {
  margin: 0 0 1rem;
  padding-left: 1.1rem;
  color: var(--color-muted);
  font-size: 0.92rem;
}

.tips li {
  margin-bottom: 0.4rem;
}

.full-link {
  display: block;
  text-align: center;
  text-decoration: none;
}

.full-link:hover {
  text-decoration: none;
}

.map-section {
  padding: 1.5rem;
}

.map-section .section-title {
  margin-bottom: 0.25rem;
}

.map-section .section-lead {
  margin: 0 0 1rem;
}

.cart-section {
  padding: 0.75rem 1rem;
  background: #fafcfc;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  position: relative;
}

.cart-section.added {
  background: var(--color-accent-soft);
  border-color: var(--color-accent-soft);
}

.cart-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cart-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text);
}

.cart-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mini-btn {
  width: 1.75rem;
  height: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-accent);
  background: #fff;
  color: var(--color-accent);
  border-radius: 8px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mini-btn:hover {
  background: var(--color-accent);
  color: #fff;
}

.cart-qty {
  min-width: 3rem;
  text-align: center;
  font-weight: 600;
  color: var(--color-accent);
}

.added-toast {
  position: absolute;
  top: -2rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-accent);
  color: #fff;
  padding: 0.35rem 0.85rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(13, 107, 107, 0.3);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-4px);
}
</style>
