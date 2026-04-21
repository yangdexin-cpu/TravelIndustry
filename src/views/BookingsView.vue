<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DestinationCard from '../components/DestinationCard.vue'
import { destinations } from '../data/destinations'
import { useWishlist } from '../composables/useWishlist'
import { useTripPlanner } from '../composables/useTripPlanner'
import { useCart } from '../composables/useCart'

const { ids, count, clear, remove } = useWishlist()
const { totalDays, addToDay, byDay } = useTripPlanner()
const { addToCart, getQuantity, isInCart } = useCart()

const saved = computed(() => {
  const set = new Set(ids.value)
  return destinations.filter((d) => set.has(d.id))
})

const showingActions = ref(new Set())
const selectedDays = ref({})
const showAdded = ref(new Set())

function toggleActions(id) {
  if (showingActions.value.has(id)) {
    showingActions.value.delete(id)
  } else {
    showingActions.value.add(id)
  }
}

function getSelectedDay(id) {
  return selectedDays.value[id] ?? 1
}

function setSelectedDay(id, day) {
  selectedDays.value[id] = day
}

function handleAddToPlanner(dest) {
  const day = getSelectedDay(dest.id)
  addToDay(dest.id, day)
  showAdded.value.add(dest.id)
  setTimeout(() => {
    showAdded.value.delete(dest.id)
  }, 1500)
}

function handleAddToCart(dest) {
  addToCart(dest.id, 1)
  showAdded.value.add(dest.id)
  setTimeout(() => {
    showAdded.value.delete(dest.id)
  }, 1500)
}

function handleRemoveFromWishlist(destId) {
  remove(destId)
  showingActions.value.delete(destId)
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1 class="section-title">我的收藏</h1>
      <p class="section-lead">
        收藏列表来自 composable + localStorage，可在卡片与详情页随时增减。
      </p>
      <div v-if="count > 0" class="toolbar">
        <span class="meta">共 {{ count }} 个目的地</span>
        <button type="button" class="btn btn-ghost" @click="clear">清空收藏</button>
      </div>
    </header>

    <div v-if="saved.length === 0" class="empty card">
      <div class="empty-icon" aria-hidden="true">♡</div>
      <h2>还没有收藏</h2>
      <p>在目的地卡片右上角点心形，或打开详情页点击「加入收藏」。</p>
      <RouterLink to="/destinations" class="btn btn-primary">去逛逛</RouterLink>
    </div>

    <div v-else class="grid">
      <div v-for="d in saved" :key="d.id" class="wishlist-card card">
        <RouterLink :to="`/destinations/${d.slug}`" class="card-link">
          <div class="card-media">
            <img
              :src="d.image"
              :alt="`${d.name}风景`"
              loading="lazy"
              width="400"
              height="260"
            />
            <div class="media-overlay" />
            <div class="media-caption">
              <span class="name">{{ d.name }}</span>
              <span class="tagline">{{ d.tagline }}</span>
            </div>
          </div>
        </RouterLink>
        <div class="card-body">
          <div class="card-header">
            <div>
              <span class="badge">{{ d.country }}</span>
              <span class="rating">★ {{ d.rating }}</span>
            </div>
            <div class="price-section">
              <span class="price-label">起价</span>
              <span class="price">¥{{ d.priceFrom }}</span>
              <span class="nights">/ {{ d.nights }} 晚</span>
            </div>
          </div>
          <p class="desc">{{ d.description }}</p>
        </div>
        <div class="card-actions">
          <button
            type="button"
            class="action-btn primary"
            :class="{ added: showingActions.has(d.id) || showAdded.has(d.id) }"
            @click="toggleActions(d.id)"
          >
            <span v-if="showAdded.has(d.id)">已添加 ✓</span>
            <span v-else>快速操作</span>
          </button>
        </div>
        <Transition name="slide">
          <div v-if="showingActions.has(d.id)" class="quick-actions">
            <div class="action-group">
              <span class="action-label">加入行程</span>
              <div class="action-row">
                <select
                  class="day-select"
                  :value="getSelectedDay(d.id)"
                  @change="setSelectedDay(d.id, Number($event.target.value))"
                >
                  <option v-for="day in totalDays" :key="day" :value="day">
                    第 {{ day }} 天
                  </option>
                </select>
                <button
                  type="button"
                  class="mini-btn"
                  @click="handleAddToPlanner(d)"
                >
                  加入
                </button>
              </div>
            </div>
            <div class="action-group">
              <span class="action-label">加入意向单</span>
              <div class="action-row">
                <button
                  type="button"
                  class="mini-btn wide"
                  :class="{ 'in-cart': isInCart(d.id) }"
                  @click="handleAddToCart(d)"
                >
                  {{ isInCart(d.id) ? `${getQuantity(d.id)} 人` : '加入' }}
                </button>
              </div>
            </div>
            <div class="action-footer">
              <RouterLink :to="`/destinations/${d.slug}`" class="detail-link">
                查看详情 →
              </RouterLink>
              <button
                type="button"
                class="remove-btn"
                @click="handleRemoveFromWishlist(d.id)"
              >
                取消收藏
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.meta {
  font-size: 0.9rem;
  color: var(--color-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.empty {
  padding: 2.5rem 1.5rem;
  text-align: center;
  max-width: 420px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 2.5rem;
  color: var(--color-accent);
  margin-bottom: 0.5rem;
}

.empty h2 {
  margin-bottom: 0.35rem;
}

.empty p {
  color: var(--color-muted);
  margin: 0 0 1.25rem;
}

.empty a {
  text-decoration: none;
}

.wishlist-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.wishlist-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.card-link {
  text-decoration: none;
  color: inherit;
}

.card-media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #e8eef0;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s ease;
}

.wishlist-card:hover .card-media img {
  transform: scale(1.04);
}

.media-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(20, 35, 42, 0.75), transparent 55%);
}

.media-caption {
  position: absolute;
  left: 1rem;
  right: 1rem;
  bottom: 0.85rem;
  color: #fff;
}

.media-caption .name {
  display: block;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
}

.media-caption .tagline {
  font-size: 0.85rem;
  opacity: 0.92;
}

.card-body {
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .badge {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin-right: 0.75rem;
}

.card-header .rating {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-accent);
}

.price-section {
  text-align: right;
}

.price-section .price-label {
  display: block;
  font-size: 0.7rem;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.price-section .price {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-text);
}

.price-section .nights {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.card-body .desc {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-actions {
  padding: 0 1.15rem 1rem;
}

.action-btn {
  width: 100%;
  padding: 0.5rem 1rem;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.action-btn.primary {
  border: 1px solid var(--color-accent);
  background: #fff;
  color: var(--color-accent);
}

.action-btn.primary:hover {
  background: var(--color-accent);
  color: #fff;
}

.action-btn.added {
  background: var(--color-accent-soft);
  border-color: var(--color-accent-soft);
}

.quick-actions {
  padding: 1rem 1.15rem;
  border-top: 1px solid var(--color-border);
  background: #fafcfc;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.action-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.action-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-muted);
}

.action-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.day-select {
  flex: 1;
  font: inherit;
  font-size: 0.85rem;
  padding: 0.4rem 0.6rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: #fff;
}

.mini-btn {
  padding: 0.4rem 1rem;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid var(--color-accent);
  background: #fff;
  color: var(--color-accent);
  cursor: pointer;
  transition: all 0.15s ease;
}

.mini-btn:hover {
  background: var(--color-accent);
  color: #fff;
}

.mini-btn.wide {
  flex: 1;
}

.mini-btn.in-cart {
  background: var(--color-accent-soft);
  border-color: var(--color-accent-soft);
}

.action-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.5rem;
  border-top: 1px dashed var(--color-border);
}

.detail-link {
  font-size: 0.85rem;
  color: var(--color-accent);
  text-decoration: none;
}

.detail-link:hover {
  text-decoration: underline;
}

.remove-btn {
  background: none;
  border: none;
  font: inherit;
  font-size: 0.8rem;
  color: var(--color-warm);
  cursor: pointer;
  padding: 0;
}

.remove-btn:hover {
  text-decoration: underline;
}

.slide-enter-active,
.slide-leave-active {
  transition: max-height 0.3s ease, opacity 0.3s ease, padding 0.3s ease;
  max-height: 300px;
  opacity: 1;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  padding-top: 0;
  padding-bottom: 0;
}
</style>
