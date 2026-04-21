import { ref, computed, watch } from 'vue'
import { getDestinationById } from '../data/destinations'

const STORAGE_KEY = 'yuntu-planner-items'
const TOTAL_DAYS = 5

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    
    const validItems = parsed
      .filter((x) => x && typeof x.destId === 'string' && typeof x.day === 'number')
      .filter((x) => x.day >= 1 && x.day <= TOTAL_DAYS)
      .map((x) => ({
        destId: x.destId,
        day: x.day,
        order: typeof x.order === 'number' ? x.order : 0,
      }))
    
    const outOfRangeItems = parsed.filter(
      (x) => x && typeof x.destId === 'string' && typeof x.day === 'number' && 
      (x.day < 1 || x.day > TOTAL_DAYS)
    )
    
    if (outOfRangeItems.length > 0) {
      console.warn(`Found ${outOfRangeItems.length} items with invalid day values (1-${TOTAL_DAYS}), they have been filtered out.`)
    }
    
    return validItems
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

function getMaxOrderForDay(day) {
  const dayItems = items.value.filter((x) => x.day === day)
  if (dayItems.length === 0) return 0
  return Math.max(...dayItems.map((x) => x.order))
}

export function useTripPlanner() {
  const totalDays = TOTAL_DAYS

  const enriched = computed(() =>
    items.value.map((row) => {
      const dest = getDestinationById(row.destId)
      return { ...row, dest }
    }),
  )

  const byDay = computed(() => {
    const map = {}
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      const dayItems = enriched.value
        .filter((row) => row.dest && row.day === d)
        .sort((a, b) => a.order - b.order)
        .map((row) => ({ ...row.dest, order: row.order }))
      map[d] = dayItems
    }
    return map
  })

  function addToDay(destId, day) {
    const d = Math.min(TOTAL_DAYS, Math.max(1, day))
    const exists = items.value.some((x) => x.destId === destId && x.day === d)
    if (exists) return
    const maxOrder = getMaxOrderForDay(d)
    items.value = [...items.value, { destId, day: d, order: maxOrder + 1 }]
  }

  function remove(destId, day) {
    items.value = items.value.filter((x) => !(x.destId === destId && x.day === day))
  }

  function move(destId, fromDay, toDay) {
    const t = Math.min(TOTAL_DAYS, Math.max(1, toDay))
    const maxOrder = getMaxOrderForDay(t)
    items.value = items.value.map((x) =>
      x.destId === destId && x.day === fromDay ? { ...x, day: t, order: maxOrder + 1 } : x,
    )
  }

  function moveUp(destId, day) {
    const dayItems = items.value.filter((x) => x.day === day).sort((a, b) => a.order - b.order)
    const currentIndex = dayItems.findIndex((x) => x.destId === destId)
    if (currentIndex <= 0) return

    const currentItem = dayItems[currentIndex]
    const prevItem = dayItems[currentIndex - 1]

    items.value = items.value.map((x) => {
      if (x.destId === destId && x.day === day) {
        return { ...x, order: prevItem.order }
      }
      if (x.destId === prevItem.destId && x.day === day) {
        return { ...x, order: currentItem.order }
      }
      return x
    })
  }

  function moveDown(destId, day) {
    const dayItems = items.value.filter((x) => x.day === day).sort((a, b) => a.order - b.order)
    const currentIndex = dayItems.findIndex((x) => x.destId === destId)
    if (currentIndex === -1 || currentIndex >= dayItems.length - 1) return

    const currentItem = dayItems[currentIndex]
    const nextItem = dayItems[currentIndex + 1]

    items.value = items.value.map((x) => {
      if (x.destId === destId && x.day === day) {
        return { ...x, order: nextItem.order }
      }
      if (x.destId === nextItem.destId && x.day === day) {
        return { ...x, order: currentItem.order }
      }
      return x
    })
  }

  function copyFromPreviousDay(day) {
    if (day <= 1) return
    const prevDay = day - 1
    const prevDayItems = items.value.filter((x) => x.day === prevDay)
    const maxOrder = getMaxOrderForDay(day)

    const newItems = prevDayItems.map((item, index) => ({
      destId: item.destId,
      day: day,
      order: maxOrder + 1 + index,
    }))

    const existingIds = new Set(items.value.filter((x) => x.day === day).map((x) => x.destId))
    const itemsToAdd = newItems.filter((item) => !existingIds.has(item.destId))

    items.value = [...items.value, ...itemsToAdd]
  }

  function clearDay(day) {
    items.value = items.value.filter((x) => x.day !== day)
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
    moveUp,
    moveDown,
    copyFromPreviousDay,
    clearDay,
    clear,
  }
}
