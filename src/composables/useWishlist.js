import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'yuntu-wishlist-ids'

const ids = ref(loadIds())

function loadIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.value))
}

watch(ids, persist, { deep: true })

export function useWishlist() {
  const count = computed(() => ids.value.length)

  function has(id) {
    return ids.value.includes(id)
  }

  function toggle(id) {
    const i = ids.value.indexOf(id)
    if (i === -1) ids.value = [...ids.value, id]
    else ids.value = ids.value.filter((x) => x !== id)
  }

  function remove(id) {
    ids.value = ids.value.filter((x) => x !== id)
  }

  function clear() {
    ids.value = []
  }

  return { ids, count, has, toggle, remove, clear }
}
