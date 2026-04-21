<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import DestinationCard from '../components/DestinationCard.vue'
import { destinations } from '../data/destinations'
import { useWishlist } from '../composables/useWishlist'

const { ids, count, clear } = useWishlist()

const saved = computed(() => {
  const set = new Set(ids.value)
  return destinations.filter((d) => set.has(d.id))
})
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
      <DestinationCard
        v-for="d in saved"
        :key="d.id"
        :destination="d"
        compact
      />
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
</style>
