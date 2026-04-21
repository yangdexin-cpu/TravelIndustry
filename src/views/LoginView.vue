<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login, validateUsername, validatePassword } = useAuth()

const username = ref('')
const password = ref('')
const isLoading = ref(false)
const error = ref('')
const success = ref('')
const touched = ref({
  username: false,
  password: false,
})

const usernameError = computed(() => {
  if (!touched.value.username) return null
  return validateUsername(username.value)
})

const passwordError = computed(() => {
  if (!touched.value.password) return null
  return validatePassword(password.value)
})

const canSubmit = computed(() => {
  return (
    !usernameError.value &&
    !passwordError.value &&
    username.value.trim() !== '' &&
    password.value !== '' &&
    !isLoading.value
  )
})

function handleBlur(field) {
  touched.value[field] = true
}

async function handleSubmit() {
  touched.value.username = true
  touched.value.password = true

  if (!canSubmit.value) return

  error.value = ''
  success.value = ''
  isLoading.value = true

  try {
    await login(username.value, password.value)
    success.value = '登录成功，正在跳转...'
    setTimeout(() => {
      router.push('/')
    }, 800)
  } catch (e) {
    error.value = e.message || '登录失败，请重试'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <header class="auth-header">
        <h1 class="auth-title">欢迎回来</h1>
        <p class="auth-subtitle">登录您的云途账户，开始规划下一段旅程</p>
      </header>

      <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
        <div class="form-field" :class="{ error: usernameError }">
          <label for="login-username" class="form-label">用户名</label>
          <input
            id="login-username"
            v-model="username"
            type="text"
            class="form-input"
            :class="{ invalid: usernameError }"
            placeholder="请输入用户名"
            autocomplete="username"
            @blur="handleBlur('username')"
          />
          <p v-if="usernameError" class="form-error">{{ usernameError }}</p>
        </div>

        <div class="form-field" :class="{ error: passwordError }">
          <label for="login-password" class="form-label">密码</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            class="form-input"
            :class="{ invalid: passwordError }"
            placeholder="请输入密码"
            autocomplete="current-password"
            @blur="handleBlur('password')"
          />
          <p v-if="passwordError" class="form-error">{{ passwordError }}</p>
        </div>

        <div v-if="error" class="form-alert alert-error">
          {{ error }}
        </div>

        <div v-if="success" class="form-alert alert-success">
          {{ success }}
        </div>

        <button type="submit" class="btn btn-primary full" :disabled="!canSubmit || isLoading">
          <span v-if="isLoading">登录中...</span>
          <span v-else>登录</span>
        </button>
      </form>

      <div class="auth-footer">
        <span>还没有账户？</span>
        <RouterLink to="/register" class="auth-link">立即注册</RouterLink>
      </div>

      <div class="auth-hint">
        <p>演示账户：</p>
        <p><strong>用户名：</strong>admin / user</p>
        <p><strong>密码：</strong>admin123 / user123</p>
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
  gap: 1rem;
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
