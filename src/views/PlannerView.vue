<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { destinations } from '../data/destinations'
import { useTripPlanner } from '../composables/useTripPlanner'

const {
  totalDays,
  byDay,
  addToDay,
  remove,
  move,
  moveUp,
  moveDown,
  copyFromPreviousDay,
  clearDay,
  clear,
} = useTripPlanner()

const pickId = ref(destinations[0]?.id ?? '')
const pickDay = ref(1)

const destOptions = computed(() =>
  destinations.map((d) => ({ id: d.id, label: `${d.name} · ${d.tagline}` })),
)

function submitAdd() {
  if (!pickId.value) return
  addToDay(pickId.value, pickDay.value)
}

function onMove(destId, fromDay, event) {
  const to = Number(event.target.value)
  if (!Number.isFinite(to)) return
  move(destId, fromDay, to)
  event.target.value = String(fromDay)
}

function handleMoveUp(destId, day) {
  moveUp(destId, day)
}

function handleMoveDown(destId, day) {
  moveDown(destId, day)
}

function handleCopyPrev(day) {
  copyFromPreviousDay(day)
}

function handleClearDay(day) {
  clearDay(day)
}

function canMoveUp(place, day) {
  const dayList = byDay.value[day]
  const index = dayList.findIndex((p) => p.id === place.id)
  return index > 0
}

function canMoveDown(place, day) {
  const dayList = byDay.value[day]
  const index = dayList.findIndex((p) => p.id === place.id)
  return index < dayList.length - 1
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1 class="section-title">行程规划</h1>
      <p class="section-lead">
        将目的地安排到最多 {{ totalDays }} 天的行程轴上；数据保存在本地，可与详情页「加入规划」联动。
      </p>
    </header>

    <section class="card add-panel">
      <h2 class="panel-title">添加目的地</h2>
      <div class="add-row">
        <label class="field">
          <span>目的地</span>
          <select v-model="pickId" class="input">
            <option v-for="o in destOptions" :key="o.id" :value="o.id">
              {{ o.label }}
            </option>
          </select>
        </label>
        <label class="field narrow">
          <span>放到</span>
          <select v-model.number="pickDay" class="input">
            <option v-for="d in totalDays" :key="d" :value="d">第 {{ d }} 天</option>
          </select>
        </label>
        <button type="button" class="btn btn-primary" @click="submitAdd">加入行程</button>
      </div>
    </section>

    <div class="board">
      <div v-for="day in totalDays" :key="day" class="day-col card">
        <header class="day-head">
          <div class="day-head-left">
            <span class="day-badge">Day {{ day }}</span>
            <span class="day-title">第 {{ day }} 天</span>
          </div>
          <div class="day-head-actions">
            <button
              v-if="day > 1"
              type="button"
              class="mini-action-btn"
              :disabled="byDay[day - 1].length === 0"
              aria-label="复制前一天安排"
              @click="handleCopyPrev(day)"
            >
              📋
            </button>
            <button
              v-if="byDay[day].length > 0"
              type="button"
              class="mini-action-btn"
              aria-label="清空当天"
              @click="handleClearDay(day)"
            >
              🗑️
            </button>
          </div>
        </header>
        <ul class="day-list">
          <li v-for="place in byDay[day]" :key="place.slug + day" class="day-item">
            <div class="place-main">
              <img :src="place.image" :alt="place.name" width="80" height="52" />
              <div>
                <span class="place-name">{{ place.name }}</span>
                <span class="place-line">{{ place.tagline }}</span>
              </div>
            </div>
            <div class="place-tools">
              <div class="reorder-btns">
                <button
                  type="button"
                  class="reorder-btn"
                  :disabled="!canMoveUp(place, day)"
                  aria-label="上移"
                  @click="handleMoveUp(place.id, day)"
                >
                  ↑
                </button>
                <button
                  type="button"
                  class="reorder-btn"
                  :disabled="!canMoveDown(place, day)"
                  aria-label="下移"
                  @click="handleMoveDown(place.id, day)"
                >
                  ↓
                </button>
              </div>
              <label class="sr-only" :for="`move-${place.slug}-${day}`">移动到</label>
              <select
                :id="`move-${place.slug}-${day}`"
                class="mini-select"
                :value="String(day)"
                @change="onMove(place.id, day, $event)"
              >
                <option v-for="d in totalDays" :key="d" :value="String(d)">
                  第 {{ d }} 天
                </option>
              </select>
              <button
                type="button"
                class="icon-btn"
                aria-label="从行程移除"
                @click="remove(place.id, day)"
              >
                ×
              </button>
            </div>
          </li>
          <li v-if="byDay[day].length === 0" class="empty-day">
            {{ day > 1 ? '点击 📋 复制前一天安排' : '本日暂无安排' }}
          </li>
        </ul>
      </div>
    </div>

    <div class="footer-actions">
      <button type="button" class="btn btn-ghost" @click="clear">清空全部行程</button>
      <RouterLink to="/destinations" class="btn btn-warm">再去挑几个目的地</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.add-panel {
  padding: 1.15rem 1.25rem;
}

.panel-title {
  margin: 0 0 0.85rem;
  font-size: 1rem;
  font-family: var(--font-display);
}

.add-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: flex-end;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-muted);
  flex: 1;
  min-width: 200px;
}

.field.narrow {
  flex: 0 0 auto;
  min-width: 120px;
}

.input {
  font: inherit;
  padding: 0.55rem 0.65rem;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: #fafcfc;
}

.board {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.day-col {
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 200px;
}

.day-head {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(90deg, var(--color-accent-soft), transparent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.day-head-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.day-head-actions {
  display: flex;
  gap: 0.25rem;
}

.day-badge {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--color-accent);
}

.day-title {
  font-weight: 600;
}

.mini-action-btn {
  width: 1.75rem;
  height: 1.75rem;
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.mini-action-btn:hover:not(:disabled) {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.mini-action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.reorder-btns {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.reorder-btn {
  width: 1.5rem;
  height: 1rem;
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 4px;
  font-size: 0.7rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-muted);
  transition: all 0.15s ease;
}

.reorder-btn:hover:not(:disabled) {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.reorder-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.day-list {
  list-style: none;
  margin: 0;
  padding: 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.day-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: #fff;
}

.place-main {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.place-main img {
  width: 72px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px;
}

.place-name {
  display: block;
  font-weight: 600;
  font-size: 0.92rem;
}

.place-line {
  font-size: 0.75rem;
  color: var(--color-muted);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.place-tools {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.mini-select {
  flex: 1;
  font: inherit;
  font-size: 0.8rem;
  padding: 0.35rem 0.4rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.icon-btn {
  border: none;
  background: var(--color-warm-soft);
  color: var(--color-warm);
  width: 2rem;
  height: 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

.icon-btn:hover {
  opacity: 0.9;
}

.empty-day {
  padding: 1rem 0.5rem;
  text-align: center;
  font-size: 0.85rem;
  color: var(--color-muted);
}

.footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  justify-content: flex-end;
}

.footer-actions a {
  text-decoration: none;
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
