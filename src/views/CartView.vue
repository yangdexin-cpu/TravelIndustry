<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCart } from '../composables/useCart'
import { useAuth } from '../composables/useAuth'

const {
  enriched,
  selectedCount,
  totalPrice,
  hasSelected,
  allSelected,
  updateQuantity,
  removeFromCart,
  toggleSelection,
  toggleAllSelection,
  clearCart,
  validatePhone,
  validateName,
  validateTravelDate,
} = useCart()

const { isAuthenticated } = useAuth()

const showCheckout = ref(false)
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const submitError = ref('')

const contactName = ref('')
const contactPhone = ref('')
const travelDate = ref('')
const specialRequest = ref('')
const touched = ref({
  contactName: false,
  contactPhone: false,
  travelDate: false,
})

const contactNameError = computed(() => {
  if (!touched.value.contactName) return null
  return validateName(contactName.value)
})

const contactPhoneError = computed(() => {
  if (!touched.value.contactPhone) return null
  return validatePhone(contactPhone.value)
})

const travelDateError = computed(() => {
  if (!touched.value.travelDate) return null
  return validateTravelDate(travelDate.value)
})

const canSubmit = computed(() => {
  return (
    hasSelected.value &&
    !contactNameError.value &&
    !contactPhoneError.value &&
    !travelDateError.value &&
    contactName.value.trim() !== '' &&
    contactPhone.value.trim() !== '' &&
    travelDate.value !== '' &&
    !isSubmitting.value
  )
})

function handleBlur(field) {
  touched.value[field] = true
}

function handleQuantityChange(destId, delta) {
  const item = enriched.value.find((x) => x.destId === destId)
  if (!item) return
  const newQty = item.quantity + delta
  if (newQty < 1 || newQty > 10) return
  updateQuantity(destId, newQty)
}

function openCheckout() {
  if (!isAuthenticated.value) {
    submitError.value = '请先登录后再提交意向单'
    return
  }
  if (!hasSelected.value) {
    submitError.value = '请至少选择一个目的地'
    return
  }
  showCheckout.value = true
  submitError.value = ''
  submitSuccess.value = false
}

function closeCheckout() {
  showCheckout.value = false
}

async function handleSubmit() {
  touched.value.contactName = true
  touched.value.contactPhone = true
  touched.value.travelDate = true

  if (!canSubmit.value) return

  isSubmitting.value = true
  submitError.value = ''

  try {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    submitSuccess.value = true
    clearCart()
  } catch {
    submitError.value = '提交失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

function resetForm() {
  contactName.value = ''
  contactPhone.value = ''
  travelDate.value = ''
  specialRequest.value = ''
  touched.value = {
    contactName: false,
    contactPhone: false,
    travelDate: false,
  }
  submitSuccess.value = false
  submitError.value = ''
  closeCheckout()
}

const today = computed(() => {
  const d = new Date()
  return d.toISOString().split('T')[0]
})
</script>

<template>
  <div class="cart-page">
    <header class="page-head">
      <h1 class="section-title">我的意向单</h1>
      <p class="section-lead">
        管理您感兴趣的目的地，调整出行人数，一键提交意向。
      </p>
    </header>

    <div v-if="enriched.length === 0" class="empty card">
      <div class="empty-icon" aria-hidden="true">🛒</div>
      <h2>意向单是空的</h2>
      <p>浏览目的地，点击「加入意向单」开始规划您的旅程。</p>
      <RouterLink to="/destinations" class="btn btn-primary">去逛逛</RouterLink>
    </div>

    <div v-else class="cart-content">
      <div class="cart-list card">
        <div class="cart-header">
          <label class="select-all">
            <input
              type="checkbox"
              :checked="allSelected"
              @change="toggleAllSelection"
            />
            <span>全选</span>
          </label>
          <div class="header-meta">
            <span class="count">共 {{ enriched.length }} 件商品</span>
            <button type="button" class="text-btn" @click="clearCart">清空意向单</button>
          </div>
        </div>

        <div v-for="item in enriched" :key="item.destId" class="cart-item" :class="{ selected: item.selected }">
          <label class="item-checkbox">
            <input
              type="checkbox"
              :checked="item.selected"
              @change="toggleSelection(item.destId)"
            />
          </label>

          <RouterLink v-if="item.dest" :to="`/destinations/${item.dest.slug}`" class="item-media">
            <img :src="item.dest.image" :alt="item.dest.name" width="120" height="90" />
          </RouterLink>

          <div class="item-info">
            <RouterLink v-if="item.dest" :to="`/destinations/${item.dest.slug}`" class="item-name">
              {{ item.dest.name }}
            </RouterLink>
            <p v-if="item.dest" class="item-tagline">{{ item.dest.tagline }}</p>
            <span v-if="item.dest" class="item-price">¥{{ item.dest.priceFrom }} / 人</span>
          </div>

          <div class="item-qty">
            <span class="qty-label">人数：</span>
            <div class="qty-controls">
              <button
                type="button"
                class="qty-btn"
                :disabled="item.quantity <= 1"
                @click="handleQuantityChange(item.destId, -1)"
              >
                −
              </button>
              <span class="qty-value">{{ item.quantity }}</span>
              <button
                type="button"
                class="qty-btn"
                :disabled="item.quantity >= 10"
                @click="handleQuantityChange(item.destId, 1)"
              >
                +
              </button>
            </div>
          </div>

          <div class="item-subtotal">
            <span class="subtotal-label">小计</span>
            <span class="subtotal-amount">¥{{ item.subtotal.toLocaleString() }}</span>
          </div>

          <button
            type="button"
            class="item-remove"
            aria-label="移除"
            @click="removeFromCart(item.destId)"
          >
            ×
          </button>
        </div>
      </div>

      <div class="cart-summary card">
        <h3>订单摘要</h3>
        <div class="summary-row">
          <span>已选目的地</span>
          <span>{{ selectedCount }} 人</span>
        </div>
        <div class="summary-row total">
          <span>预估总价</span>
          <span class="total-amount">¥{{ totalPrice.toLocaleString() }}</span>
        </div>

        <div v-if="submitError && !showCheckout" class="form-alert alert-error">
          {{ submitError }}
        </div>

        <button
          type="button"
          class="btn btn-primary full"
          :disabled="!hasSelected"
          @click="openCheckout"
        >
          提交意向 ({{ selectedCount }})
        </button>

        <p class="summary-note">
          * 价格为预估，实际价格以最终确认为准
        </p>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCheckout" class="modal-overlay" @click.self="closeCheckout">
          <div class="modal">
            <header class="modal-header">
              <h2>提交意向单</h2>
              <button type="button" class="modal-close" @click="closeCheckout" aria-label="关闭">×</button>
            </header>

            <div v-if="submitSuccess" class="submit-success">
              <div class="success-icon">✓</div>
              <h3>提交成功！</h3>
              <p>我们的旅行顾问将在 24 小时内与您联系。</p>
              <button type="button" class="btn btn-primary" @click="resetForm">
                完成
              </button>
            </div>

            <form v-else @submit.prevent="handleSubmit" class="checkout-form" novalidate>
              <div class="form-section">
                <h4>联系方式</h4>

                <div class="form-field" :class="{ error: contactNameError }">
                  <label for="contact-name" class="form-label">联系人姓名 <span class="required">*</span></label>
                  <input
                    id="contact-name"
                    v-model="contactName"
                    type="text"
                    class="form-input"
                    :class="{ invalid: contactNameError }"
                    placeholder="请输入您的姓名"
                    @blur="handleBlur('contactName')"
                  />
                  <p v-if="contactNameError" class="form-error">{{ contactNameError }}</p>
                </div>

                <div class="form-field" :class="{ error: contactPhoneError }">
                  <label for="contact-phone" class="form-label">手机号码 <span class="required">*</span></label>
                  <input
                    id="contact-phone"
                    v-model="contactPhone"
                    type="tel"
                    class="form-input"
                    :class="{ invalid: contactPhoneError }"
                    placeholder="请输入手机号码"
                    @blur="handleBlur('contactPhone')"
                  />
                  <p v-if="contactPhoneError" class="form-error">{{ contactPhoneError }}</p>
                </div>

                <div class="form-field" :class="{ error: travelDateError }">
                  <label for="travel-date" class="form-label">计划出行日期 <span class="required">*</span></label>
                  <input
                    id="travel-date"
                    v-model="travelDate"
                    type="date"
                    :min="today"
                    class="form-input"
                    :class="{ invalid: travelDateError }"
                    @blur="handleBlur('travelDate')"
                  />
                  <p v-if="travelDateError" class="form-error">{{ travelDateError }}</p>
                </div>

                <div class="form-field">
                  <label for="special-request" class="form-label">特殊需求（选填）</label>
                  <textarea
                    id="special-request"
                    v-model="specialRequest"
                    class="form-textarea"
                    placeholder="例如：是否需要接机、住宿偏好、特殊节日等..."
                    rows="3"
                  ></textarea>
                </div>
              </div>

              <div class="form-section summary-section">
                <h4>意向目的地</h4>
                <div class="mini-items">
                  <div v-for="item in selectedItems" :key="item.destId" class="mini-item">
                    <span class="mini-name">{{ item.dest?.name }}</span>
                    <span class="mini-meta">{{ item.quantity }} 人 × ¥{{ item.dest?.priceFrom }}</span>
                  </div>
                </div>
                <div class="mini-total">
                  <span>预估总价</span>
                  <span class="mini-total-amount">¥{{ totalPrice.toLocaleString() }}</span>
                </div>
              </div>

              <div v-if="submitError" class="form-alert alert-error">
                {{ submitError }}
              </div>

              <div class="form-actions">
                <button type="button" class="btn btn-ghost" @click="closeCheckout">取消</button>
                <button type="submit" class="btn btn-primary" :disabled="!canSubmit || isSubmitting">
                  <span v-if="isSubmitting">提交中...</span>
                  <span v-else>确认提交</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.cart-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 900px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
}

.empty {
  padding: 3rem 1.5rem;
  text-align: center;
  max-width: 420px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty h2 {
  margin-bottom: 0.5rem;
}

.empty p {
  color: var(--color-muted);
  margin: 0 0 1.5rem;
}

.empty a {
  text-decoration: none;
}

.cart-list {
  overflow: hidden;
}

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(90deg, var(--color-accent-soft), transparent);
}

.select-all {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
}

.select-all input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--color-accent);
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.85rem;
  color: var(--color-muted);
}

.count {
  font-weight: 500;
}

.text-btn {
  background: none;
  border: none;
  color: var(--color-warm);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
}

.text-btn:hover {
  text-decoration: underline;
}

.cart-item {
  display: grid;
  grid-template-columns: auto 140px 1fr auto auto auto auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
  background: #fff;
  transition: background 0.15s ease;
}

.cart-item:hover {
  background: #fafcfc;
}

.cart-item.selected {
  background: var(--color-accent-soft);
}

@media (max-width: 768px) {
  .cart-item {
    grid-template-columns: auto 100px 1fr auto;
    grid-template-rows: auto auto auto;
    gap: 0.75rem;
  }

  .item-qty {
    grid-column: 2 / 5;
    grid-row: 2;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .item-subtotal {
    grid-column: 1 / 4;
    grid-row: 3;
    flex-direction: row;
    gap: 0.5rem;
  }

  .item-remove {
    grid-column: 4;
    grid-row: 3;
  }
}

.item-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.item-checkbox input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--color-accent);
}

.item-media {
  display: block;
}

.item-media img {
  width: 120px;
  height: 90px;
  object-fit: cover;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .item-media img {
    width: 100px;
    height: 75px;
  }
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-name {
  font-weight: 600;
  color: var(--color-text);
  text-decoration: none;
}

.item-name:hover {
  color: var(--color-accent);
  text-decoration: underline;
}

.item-tagline {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin: 0;
}

.item-price {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-accent);
}

.item-qty {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.qty-label {
  font-size: 0.8rem;
  color: var(--color-muted);
}

.qty-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.qty-btn {
  width: 1.75rem;
  height: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  background: #fff;
  border-radius: 6px;
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease;
}

.qty-btn:hover:not(:disabled) {
  background: var(--color-accent-soft);
  border-color: var(--color-accent);
}

.qty-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-value {
  min-width: 2rem;
  text-align: center;
  font-weight: 600;
}

.item-subtotal {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  min-width: 100px;
}

.subtotal-label {
  font-size: 0.75rem;
  color: var(--color-muted);
  text-transform: uppercase;
}

.subtotal-amount {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-warm);
}

.item-remove {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 50%;
  font-size: 1.25rem;
  color: var(--color-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.item-remove:hover {
  background: var(--color-warm-soft);
  color: var(--color-warm);
}

.cart-summary {
  padding: 1.5rem;
  position: sticky;
  top: 6rem;
}

.cart-summary h3 {
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  font-size: 0.9rem;
  color: var(--color-muted);
}

.summary-row.total {
  padding-top: 1rem;
  margin-top: 0.5rem;
  border-top: 1px solid var(--color-border);
  font-size: 1rem;
  color: var(--color-text);
  font-weight: 600;
}

.total-amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-warm);
}

.full {
  width: 100%;
  padding: 0.85rem 1.5rem;
  font-size: 1rem;
  margin-top: 1rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.summary-note {
  font-size: 0.75rem;
  color: var(--color-muted);
  margin: 0.75rem 0 0;
  text-align: center;
}

.form-alert {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  text-align: center;
  margin: 0.75rem 0;
}

.alert-error {
  background: var(--color-warm-soft);
  color: var(--color-warm);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 35, 42, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 100;
}

.modal {
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border-radius: var(--radius-lg);
  box-shadow: 0 20px 60px rgba(20, 35, 42, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--color-border);
}

.modal-header h2 {
  font-size: 1.25rem;
  margin: 0;
}

.modal-close {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 50%;
  font-size: 1.25rem;
  color: var(--color-muted);
  cursor: pointer;
  transition: background 0.15s ease;
}

.modal-close:hover {
  background: var(--color-accent-soft);
}

.checkout-form {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-section h4 {
  font-size: 0.95rem;
  margin: 0;
  color: var(--color-text);
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text);
}

.required {
  color: var(--color-warm);
}

.form-input,
.form-textarea {
  padding: 0.75rem 1rem;
  font: inherit;
  font-size: 0.95rem;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: #fafcfc;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: rgba(13, 107, 107, 0.45);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.form-input.invalid,
.form-textarea.invalid {
  border-color: var(--color-warm);
}

.form-error {
  font-size: 0.8rem;
  color: var(--color-warm);
  margin: 0;
}

.summary-section {
  padding: 1rem;
  background: var(--color-accent-soft);
  border-radius: 10px;
}

.mini-items {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.mini-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
}

.mini-name {
  font-weight: 500;
}

.mini-meta {
  color: var(--color-muted);
}

.mini-total {
  display: flex;
  justify-content: space-between;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px dashed rgba(13, 107, 107, 0.2);
  font-weight: 600;
}

.mini-total-amount {
  color: var(--color-warm);
  font-size: 1.1rem;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.form-actions .btn {
  flex: 1;
}

.submit-success {
  padding: 2rem;
  text-align: center;
}

.success-icon {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e6f3e6;
  border-radius: 50%;
  font-size: 2rem;
  color: #2d6a2d;
}

.submit-success h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.submit-success p {
  color: var(--color-muted);
  margin-bottom: 1.5rem;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 0.2s ease;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: scale(0.95) translateY(10px);
}
</style>
