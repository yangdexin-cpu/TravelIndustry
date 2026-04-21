import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'yuntu-user'

const currentUser = ref(loadUser())

function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && parsed.username
      ? { username: parsed.username, email: parsed.email || '' }
      : null
  } catch {
    return null
  }
}

function persist() {
  if (currentUser.value) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser.value))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

watch(currentUser, persist, { deep: true })

const mockUsers = new Map([
  ['admin', { password: 'admin123', email: 'admin@yuntu.com' }],
  ['user', { password: 'user123', email: 'user@example.com' }],
])

export function useAuth() {
  const isAuthenticated = computed(() => !!currentUser.value)
  const username = computed(() => currentUser.value?.username || '')
  const email = computed(() => currentUser.value?.email || '')

  function register(username, password, email) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!username || username.length < 2) {
          reject({ message: '用户名至少需要2个字符' })
          return
        }
        if (!password || password.length < 6) {
          reject({ message: '密码至少需要6个字符' })
          return
        }
        if (mockUsers.has(username.toLowerCase())) {
          reject({ message: '用户名已存在' })
          return
        }
        mockUsers.set(username.toLowerCase(), { password, email })
        resolve({ message: '注册成功' })
      }, 600)
    })
  }

  function login(username, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userData = mockUsers.get(username.toLowerCase())
        if (!userData) {
          reject({ message: '用户名不存在' })
          return
        }
        if (userData.password !== password) {
          reject({ message: '密码错误' })
          return
        }
        currentUser.value = {
          username,
          email: userData.email,
        }
        resolve({ username, email: userData.email })
      }, 600)
    })
  }

  function logout() {
    currentUser.value = null
  }

  function validateUsername(value) {
    if (!value || value.trim() === '') {
      return '请输入用户名'
    }
    if (value.length < 2) {
      return '用户名至少需要2个字符'
    }
    if (value.length > 20) {
      return '用户名不能超过20个字符'
    }
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(value)) {
      return '用户名只能包含字母、数字、下划线和中文'
    }
    return null
  }

  function validateEmail(value) {
    if (!value || value.trim() === '') {
      return '请输入邮箱地址'
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      return '请输入有效的邮箱地址'
    }
    return null
  }

  function validatePassword(value) {
    if (!value) {
      return '请输入密码'
    }
    if (value.length < 6) {
      return '密码至少需要6个字符'
    }
    if (value.length > 20) {
      return '密码不能超过20个字符'
    }
    return null
  }

  function validateConfirmPassword(value, password) {
    if (!value) {
      return '请确认密码'
    }
    if (value !== password) {
      return '两次输入的密码不一致'
    }
    return null
  }

  return {
    currentUser,
    isAuthenticated,
    username,
    email,
    login,
    register,
    logout,
    validateUsername,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
  }
}
