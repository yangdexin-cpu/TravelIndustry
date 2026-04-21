<script setup>
import { ref, computed } from 'vue'
import DestinationCard from '../components/DestinationCard.vue'
import { destinations, categories } from '../data/destinations'

const query = ref('')
const activeCat = ref('all')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return destinations.filter((d) => {
    const catOk = activeCat.value === 'all' || d.category === activeCat.value
    if (!catOk) return false
    if (!q) return true
    return (
      d.name.toLowerCase().includes(q) ||
      d.tagline.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    )
  })
})

function setCat(id) {
  activeCat.value = id
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1 class="section-title">目的地</h1>
      <p class="section-lead">
        按主题筛选并支持关键词搜索；路由参数详情页与收藏、行程模块联动。
      </p>
      <div class="toolbar card">
        <label class="search">
          <span class="sr-only">搜索目的地</span>
          <input
            v-model="query"
            type="search"
            class="search-input"
            placeholder="搜索城市、标语或简介…"
            autocomplete="off"
          />
        </label>
        <div class="chips" role="tablist" aria-label="分类筛选">
          <button
            v-for="c in categories"
            :key="c.id"
            type="button"
            role="tab"
            class="chip"
            :class="{ active: activeCat === c.id }"
            :aria-selected="activeCat === c.id"
            @click="setCat(c.id)"
          >
            {{ c.label }}
          </button>
        </div>
      </div>
    </header>

    <p v-if="filtered.length === 0" class="empty card">
      没有匹配的目的地，试试其它关键词或分类。
    </p>

    <div v-else class="grid">
      <DestinationCard
        v-for="d in filtered"
        :key="d.id"
        :destination="d"
      />
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-head {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.toolbar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 1.15rem;
  margin-top: 0.5rem;
}

.search-input {
  width: 100%;
  padding: 0.65rem 1rem;
  font: inherit;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: #fafcfc;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.search-input:focus {
  outline: none;
  border-color: rgba(13, 107, 107, 0.45);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.chip {
  border: 1px solid var(--color-border);
  background: #fff;
  padding: 0.4rem 0.85rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.chip:hover {
  color: var(--color-text);
  border-color: rgba(13, 107, 107, 0.25);
}

.chip.active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
  border-color: transparent;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.empty {
  padding: 2rem;
  text-align: center;
  color: var(--color-muted);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
