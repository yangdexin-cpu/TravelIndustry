import { ref, computed, watch } from 'vue'
import { getDestinationById } from '../data/destinations'

const STORAGE_KEY = 'yuntu-cart-items'

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((x) => x && typeof x.destId === 'string' && typeof x.quantity === 'number')
      .map((x) => ({
        destId: x.destId,
        quantity: Math.max(1, Math.min(10, x.quantity)),
        selected: x.selected !== false,
      }))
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

export function useCart() {
  const enriched = computed(() =>
    items.value.map((row) => {
      const dest = getDestinationById(row.destId)
      return {
        ...row,
        dest,
        subtotal: dest ? dest.priceFrom * row.quantity : 0,
      }
    }),
  )

  const selectedItems = computed(() => enriched.value.filter((item) => item.selected && item.dest))

  const totalCount = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))

  const selectedCount = computed(() => selectedItems.value.reduce((sum, item) => sum + item.quantity, 0))

  const totalPrice = computed(() => selectedItems.value.reduce((sum, item) => sum + item.subtotal, 0))

  const hasSelected = computed(() => selectedItems.value.length > 0)

  function getQuantity(destId) {
    const item = items.value.find((x) => x.destId === destId)
    return item ? item.quantity : 0
  }

  function isInCart(destId) {
    return items.value.some((x) => x.destId === destId)
  }

  function addToCart(destId, quantity = 1) {
    const existing = items.value.find((x) => x.destId === destId)
    const qty = Math.max(1, Math.min(10, quantity))

    if (existing) {
      existing.quantity = Math.min(10, existing.quantity + qty)
    } else {
      items.value = [...items.value, { destId, quantity: qty, selected: true }]
    }
  }

  function updateQuantity(destId, quantity) {
    const item = items.value.find((x) => x.destId === destId)
    if (!item) return
    item.quantity = Math.max(1, Math.min(10, quantity))
  }

  function removeFromCart(destId) {
    items.value = items.value.filter((x) => x.destId !== destId)
  }

  function toggleSelection(destId) {
    const item = items.value.find((x) => x.destId === destId)
    if (item) {
      item.selected = !item.selected
    }
  }

  function toggleAllSelection() {
    const allSelected = items.value.every((x) => x.selected)
    items.value.forEach((item) => {
      item.selected = !allSelected
    })
  }

  const allSelected = computed(() => items.value.length > 0 && items.value.every((x) => x.selected))

  function clearCart() {
    items.value = []
  }

  function clearSelected() {
    items.value = items.value.filter((x) => !x.selected)
  }

  function validatePhone(value) {
    if (!value || value.trim() === '') {
      return '请输入手机号码'
    }
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(value.replace(/\s/g, ''))) {
      return '请输入有效的手机号码'
    }
    return null
  }

  function validateName(value) {
    if (!value || value.trim() === '') {
      return '请输入联系人姓名'
    }
    if (value.trim().length < 2) {
      return '姓名至少需要2个字符'
    }
    return null
  }

  function validateTravelDate(value) {
    if (!value) {
      return '请选择出行日期'
    }
    const selected = new Date(value)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selected < today) {
      return '出行日期不能早于今天'
    }
    return null
  }

  return {
    items,
    enriched,
    selectedItems,
    totalCount,
    selectedCount,
    totalPrice,
    hasSelected,
    allSelected,
    getQuantity,
    isInCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleSelection,
    toggleAllSelection,
    clearCart,
    clearSelected,
    validatePhone,
    validateName,
    validateTravelDate,
  }
}
