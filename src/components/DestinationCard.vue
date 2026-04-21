<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useWishlist } from '../composables/useWishlist'
import { useCart } from '../composables/useCart'

const props = defineProps({
  destination: {
    type: Object,
    required: true,
  },
  compact: {
    type: Boolean,
    default: false,
  },
})

const { has, toggle } = useWishlist()
const { isInCart, addToCart, getQuantity } = useCart()

const showAdded = ref(false)

function onWishlistClick(e) {
  e.preventDefault()
  e.stopPropagation()
  toggle(props.destination.id)
}

function onAddToCart(e) {
  e.preventDefault()
  e.stopPropagation()
  addToCart(props.destination.id, 1)
  showAdded.value = true
  setTimeout(() => {
    showAdded.value = false
  }, 1500)
}
</script>

<template>
  <article class="card dest-card" :class="{ compact }">
    <RouterLink :to="`/destinations/${destination.slug}`" class="media-link">
      <div class="media">
        <img
          :src="destination.image"
          :alt="`${destination.name}风景`"
          loading="lazy"
          width="800"
          height="520"
        />
        <div class="media-overlay" />
        <button
          type="button"
          class="wish"
          :class="{ on: has(destination.id) }"
          :aria-pressed="has(destination.id)"
          aria-label="加入或移除收藏"
          @click="onWishlistClick"
        >
          <svg class="heart-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M12 21s-7-4.35-10-8.5C-1.5 6.5 2.5 3 7 3c2.3 0 4.2 1.2 5 2.5C12.8 4.2 14.7 3 17 3c4.5 0 8.5 3.5 5 9.5C19 16.65 12 21 12 21Z"
              fill="currentColor"
            />
          </svg>
        </button>
        <div class="media-caption">
          <span class="name">{{ destination.name }}</span>
          <span class="tagline">{{ destination.tagline }}</span>
        </div>
      </div>
    </RouterLink>
    <div class="body">
      <div class="row">
        <span class="badge">{{ destination.country }}</span>
        <span class="rating">★ {{ destination.rating }}</span>
      </div>
      <p v-if="!compact" class="desc">{{ destination.description }}</p>
      <div class="foot">
        <div>
          <span class="price-label">起价</span>
          <span class="price">¥{{ destination.priceFrom }}</span>
          <span class="nights">/ {{ destination.nights }} 晚</span>
        </div>
        <div class="foot-actions">
          <button
            type="button"
            class="cart-btn"
            :class="{ added: isInCart(destination.id) }"
            @click="onAddToCart"
          >
            <span v-if="showAdded">已加入 ✓</span>
            <span v-else-if="isInCart(destination.id)">
              {{ getQuantity(destination.id) }} 人
            </span>
            <span v-else>加入意向单</span>
          </button>
          <RouterLink :to="`/destinations/${destination.slug}`" class="link">
            详情
          </RouterLink>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.dest-card {
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dest-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.media-link {
  color: inherit;
  text-decoration: none;
}

.media-link:hover {
  text-decoration: none;
}

.media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #e8eef0;
}

.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s ease;
}

.dest-card:hover .media img {
  transform: scale(1.04);
}

.media-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(20, 35, 42, 0.75), transparent 55%);
}

.wish {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  transition: transform 0.15s ease, background 0.15s ease;
}

.wish:hover {
  transform: scale(1.06);
}

.wish.on {
  background: var(--color-warm-soft);
}

.heart-svg {
  width: 1.05rem;
  height: 1.05rem;
  color: var(--color-muted);
}

.wish.on .heart-svg {
  color: var(--color-warm);
}

.media-caption {
  position: absolute;
  left: 1rem;
  right: 1rem;
  bottom: 0.85rem;
  color: #fff;
}

.name {
  display: block;
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 600;
}

.tagline {
  font-size: 0.85rem;
  opacity: 0.92;
}

.body {
  padding: 1rem 1.15rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  flex: 1;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.rating {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-accent);
}

.desc {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.compact .desc {
  display: none;
}

.foot {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.price-label {
  display: block;
  font-size: 0.7rem;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.price {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-text);
}

.nights {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.foot-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.cart-btn {
  padding: 0.35rem 0.85rem;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid var(--color-accent);
  background: #fff;
  color: var(--color-accent);
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cart-btn:hover {
  background: var(--color-accent);
  color: #fff;
}

.cart-btn.added {
  background: var(--color-accent-soft);
  border-color: var(--color-accent-soft);
}

.link {
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
}

.link:hover {
  text-decoration: none;
  opacity: 0.85;
}
</style>
