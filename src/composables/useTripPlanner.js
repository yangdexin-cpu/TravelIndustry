import { ref, computed, watch } from 'vue'
import { getDestinationById } from '../data/destinations'

const STORAGE_KEY = 'yuntu-planner-items'

/** 行程项：目的地 id + 在第几天 */
function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((x) => x && typeof x.destId === 'string' && typeof x.day === 'number')
      .map((x) => ({ destId: x.destId, day: Math.min(7, Math.max(1, x.day)) }))
  } catch {
    return []
  }
}

const items = ref(loadItems())

watch(
  items,
  () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  },
  { deep: true },
)

export function useTripPlanner() {
  const totalDays = 5

  const enriched = computed(() =>
    items.value.map((row) => {
      const dest = getDestinationById(row.destId)
      return { ...row, dest }
    }),
  )

  const byDay = computed(() => {
    const map = {}
    for (let d = 1; d <= totalDays; d++) map[d] = []
    for (const row of enriched.value) {
      if (!row.dest) continue
      const day = row.day
      if (!map[day]) map[day] = []
      map[day].push(row.dest)
    }
    return map
  })

  function addToDay(destId, day) {
    const d = Math.min(totalDays, Math.max(1, day))
    const exists = items.value.some((x) => x.destId === destId && x.day === d)
    if (exists) return
    items.value = [...items.value, { destId, day: d }]
  }

  function remove(destId, day) {
    items.value = items.value.filter((x) => !(x.destId === destId && x.day === day))
  }

  function move(destId, fromDay, toDay) {
    const t = Math.min(totalDays, Math.max(1, toDay))
    items.value = items.value.map((x) =>
      x.destId === destId && x.day === fromDay ? { ...x, day: t } : x,
    )
  }

  function clear() {
    items.value = []
  }

  return {
    items,
    totalDays,
    enriched,
    byDay,
    addToDay,
    remove,
    move,
    clear,
  }
}
