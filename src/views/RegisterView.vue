<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { register, validateUsername, validateEmail, validatePassword, validateConfirmPassword } = useAuth()

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const error = ref('')
const success = ref('')
const touched = ref({
  username: false,
  email: false,
  password: false,
  confirmPassword: false,
})

const usernameError = computed(() => {
  if (!touched.value.username) return null
  return validateUsername(username.value)
})

const emailError = computed(() => {
  if (!touched.value.email) return null
  return validateEmail(email.value)
})

const passwordError = computed(() => {
  if (!touched.value.password) return null
  return validatePassword(password.value)
})

const confirmPasswordError = computed(() => {
  if (!touched.value.confirmPassword) return null
  return validateConfirmPassword(confirmPassword.value, password.value)
})

const canSubmit = computed(() => {
  return (
    !usernameError.value &&
    !emailError.value &&
    !passwordError.value &&
    !confirmPasswordError.value &&
    username.value.trim() !== '' &&
    email.value.trim() !== '' &&
    password.value !== '' &&
    confirmPassword.value !== '' &&
    !isLoading.value
  )
})

function handleBlur(field) {
  touched.value[field] = true
}

async function handleSubmit() {
  touched.value.username = true
  touched.value.email = true
  touched.value.password = true
  touched.value.confirmPassword = true

  if (!canSubmit.value) return

  error.value = ''
  success.value = ''
  isLoading.value = true

  try {
    await register(username.value, password.value, email.value)
    success.value = '注册成功！正在跳转到登录页...'
    setTimeout(() => {
      router.push('/login')
    }, 1200)
  } catch (e) {
    error.value = e.message || '注册失败，请重试'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <header class="auth-header">
        <h1 class="auth-title">创建账户</h1>
        <p class="auth-subtitle">加入云途，开始探索更多精彩目的地</p>
      </header>

      <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
        <div class="form-field" :class="{ error: usernameError }">
          <label for="register-username" class="form-label">用户名</label>
          <input
            id="register-username"
            v-model="username"
            type="text"
            class="form-input"
            :class="{ invalid: usernameError }"
            placeholder="请输入用户名（2-20个字符）"
            autocomplete="username"
            @blur="handleBlur('username')"
          />
          <p v-if="usernameError" class="form-error">{{ usernameError }}</p>
        </div>

        <div class="form-field" :class="{ error: emailError }">
          <label for="register-email" class="form-label">邮箱地址</label>
          <input
            id="register-email"
            v-model="email"
            type="email"
            class="form-input"
            :class="{ invalid: emailError }"
            placeholder="请输入邮箱地址"
            autocomplete="email"
            @blur="handleBlur('email')"
          />
          <p v-if="emailError" class="form-error">{{ emailError }}</p>
        </div>

        <div class="form-field" :class="{ error: passwordError }">
          <label for="register-password" class="form-label">密码</label>
          <input
            id="register-password"
            v-model="password"
            type="password"
            class="form-input"
            :class="{ invalid: passwordError }"
            placeholder="请输入密码（6-20个字符）"
            autocomplete="new-password"
            @blur="handleBlur('password')"
          />
          <p v-if="passwordError" class="form-error">{{ passwordError }}</p>
        </div>

        <div class="form-field" :class="{ error: confirmPasswordError }">
          <label for="register-confirm-password" class="form-label">确认密码</label>
          <input
            id="register-confirm-password"
            v-model="confirmPassword"
            type="password"
            class="form-input"
            :class="{ invalid: confirmPasswordError }"
            placeholder="请再次输入密码"
            autocomplete="new-password"
            @blur="handleBlur('confirmPassword')"
          />
          <p v-if="confirmPasswordError" class="form-error">{{ confirmPasswordError }}</p>
        </div>

        <div v-if="error" class="form-alert alert-error">
          {{ error }}
        </div>

        <div v-if="success" class="form-alert alert-success">
          {{ success }}
        </div>

        <button type="submit" class="btn btn-primary full" :disabled="!canSubmit || isLoading">
          <span v-if="isLoading">注册中...</span>
          <span v-else>注册</span>
        </button>
      </form>

      <div class="auth-footer">
        <span>已有账户？</span>
        <RouterLink to="/login" class="auth-link">立即登录</RouterLink>
      </div>

      <div class="auth-hint">
        <p><strong>提示：</strong></p>
        <p>• 用户名支持字母、数字、下划线和中文</p>
        <p>• 密码至少6个字符，区分大小写</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 200px);
  padding: 2rem 1rem;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 2rem;
}

.auth-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.auth-title {
  font-size: 1.75rem;
  margin-bottom: 0.5rem;
}

.auth-subtitle {
  font-size: 0.9rem;
  color: var(--color-muted);
  margin: 0;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text);
}

.form-input {
  padding: 0.75rem 1rem;
  font: inherit;
  font-size: 0.95rem;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: #fafcfc;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-input:focus {
  outline: none;
  border-color: rgba(13, 107, 107, 0.45);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.form-input.invalid {
  border-color: var(--color-warm);
}

.form-input.invalid:focus {
  box-shadow: 0 0 0 3px var(--color-warm-soft);
}

.form-error {
  font-size: 0.8rem;
  color: var(--color-warm);
  margin: 0;
}

.form-alert {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  text-align: center;
}

.alert-error {
  background: var(--color-warm-soft);
  color: var(--color-warm);
}

.alert-success {
  background: #e6f3e6;
  color: #2d6a2d;
}

.full {
  width: 100%;
  padding: 0.85rem 1.5rem;
  font-size: 1rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.auth-footer {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-border);
  font-size: 0.9rem;
  color: var(--color-muted);
}

.auth-link {
  font-weight: 600;
  color: var(--color-accent);
  text-decoration: none;
}

.auth-link:hover {
  text-decoration: underline;
}

.auth-hint {
  margin-top: 1.5rem;
  padding: 1rem;
  background: var(--color-accent-soft);
  border-radius: 10px;
  font-size: 0.8rem;
  color: var(--color-accent);
}

.auth-hint p {
  margin: 0.25rem 0;
}
</style>
