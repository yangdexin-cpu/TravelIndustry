import { ref, watch } from 'vue'

const STORAGE_KEY = 'yuntu-search-history'

const MAX_HISTORY = 10

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x) => typeof x === 'string')
  } catch {
    return []
  }
}

const history = ref(loadHistory())

watch(
  history,
  () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value))
  },
  { deep: true },
)

export function useSearchHistory() {
  const hotKeywords = ['青岛', '丽江', '三亚', '成都', '桂林', '张家界']

  function addSearch(term) {
    if (!term || term.trim() === '') return
    const normalized = term.trim()
    const filtered = history.value.filter((x) => x !== normalized)
    history.value = [normalized, ...filtered].slice(0, MAX_HISTORY)
  }

  function removeFromHistory(term) {
    history.value = history.value.filter((x) => x !== term)
  }

  function clearHistory() {
    history.value = []
  }

  return {
    history,
    hotKeywords,
    addSearch,
    removeFromHistory,
    clearHistory,
  }
}
