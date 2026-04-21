<script setup>
import { ref, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import DestinationCard from '../components/DestinationCard.vue'
import { destinations, categories } from '../data/destinations'
import { useSearchHistory } from '../composables/useSearchHistory'

const query = ref('')
const activeCat = ref('all')
const isSearching = ref(false)

const { history, hotKeywords, addSearch, removeFromHistory, clearHistory } = useSearchHistory()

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

const hasSearchQuery = computed(() => query.value.trim() !== '')

const recommendations = computed(() => {
  if (filtered.value.length > 0) return []
  if (!hasSearchQuery.value) return []
  const shuffled = [...destinations].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 4)
})

function setCat(id) {
  activeCat.value = id
}

function handleSearch(term) {
  query.value = term
  addSearch(term)
}

function clearSearch() {
  query.value = ''
}

function handleKeydown(e) {
  if (e.key === 'Enter' && query.value.trim()) {
    addSearch(query.value)
  }
}

watch(query, (newVal) => {
  if (newVal.trim()) {
    isSearching.value = true
  }
}, { immediate: false })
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
            @keydown="handleKeydown"
          />
          <button
            v-if="hasSearchQuery"
            type="button"
            class="clear-btn"
            aria-label="清除搜索"
            @click="clearSearch"
          >
            ×
          </button>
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

      <div v-if="!hasSearchQuery" class="search-suggestions card">
        <div v-if="history.length > 0" class="suggestion-group">
          <div class="suggestion-header">
            <span class="suggestion-title">最近搜索</span>
            <button type="button" class="text-btn small" @click="clearHistory">清除</button>
          </div>
          <div class="suggestion-tags">
            <button
              v-for="term in history"
              :key="term"
              type="button"
              class="suggestion-tag"
              @click="handleSearch(term)"
            >
              {{ term }}
            </button>
          </div>
        </div>
        <div class="suggestion-group">
          <span class="suggestion-title">热门关键词</span>
          <div class="suggestion-tags">
            <button
              v-for="kw in hotKeywords"
              :key="kw"
              type="button"
              class="suggestion-tag hot"
              @click="handleSearch(kw)"
            >
              {{ kw }}
            </button>
          </div>
        </div>
      </div>
    </header>

    <div v-if="filtered.length === 0 && hasSearchQuery" class="no-results card">
      <div class="no-results-icon" aria-hidden="true">🔍</div>
      <h2>没有找到相关目的地</h2>
      <p>试试其他关键词，或者看看我们为您推荐的目的地</p>
      <div v-if="recommendations.length > 0" class="recommendations">
        <h3>猜你喜欢</h3>
        <div class="grid">
          <DestinationCard
            v-for="d in recommendations"
            :key="d.id"
            :destination="d"
            compact
          />
        </div>
      </div>
      <button type="button" class="btn btn-primary" @click="clearSearch">
        查看全部目的地
      </button>
    </div>

    <p v-else-if="filtered.length === 0" class="empty card">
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

.search {
  position: relative;
}

.clear-btn {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.5rem;
  height: 1.5rem;
  border: none;
  background: var(--color-muted);
  color: #fff;
  border-radius: 50%;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;
}

.clear-btn:hover {
  background: var(--color-text);
}

.search-suggestions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.15rem;
  margin-top: 0.5rem;
}

.suggestion-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.suggestion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.suggestion-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-muted);
}

.suggestion-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.suggestion-tag {
  padding: 0.35rem 0.85rem;
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 999px;
  font-size: 0.85rem;
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.15s ease;
}

.suggestion-tag:hover {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.suggestion-tag.hot {
  border-color: var(--color-warm);
  background: var(--color-warm-soft);
  color: var(--color-warm);
}

.suggestion-tag.hot:hover {
  background: var(--color-warm);
  color: #fff;
}

.text-btn {
  background: none;
  border: none;
  font: inherit;
  font-size: 0.8rem;
  color: var(--color-muted);
  cursor: pointer;
  padding: 0;
}

.text-btn:hover {
  color: var(--color-accent);
  text-decoration: underline;
}

.text-btn.small {
  font-size: 0.75rem;
}

.no-results {
  padding: 2rem;
  text-align: center;
}

.no-results-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.no-results h2 {
  margin-bottom: 0.5rem;
  color: var(--color-text);
}

.no-results p {
  color: var(--color-muted);
  margin: 0 0 1.5rem;
}

.recommendations {
  margin-bottom: 1.5rem;
}

.recommendations h3 {
  font-size: 1rem;
  margin-bottom: 1rem;
  color: var(--color-text);
}

.recommendations .grid {
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}
</style>
