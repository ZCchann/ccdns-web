<template>
  <div class="login-wrap">
    <!-- 背景动态网格 -->
    <div class="bg-grid"></div>
    <!-- 光晕 -->
    <div class="glow glow-1"></div>
    <div class="glow glow-2"></div>

    <div class="login-card">
      <div class="card-left">
        <div class="brand">
          <div class="brand-icon">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" stroke="#4FACFE" stroke-width="2"/>
              <path d="M10 20 Q20 8 30 20 Q20 32 10 20Z" fill="#4FACFE" opacity="0.3"/>
              <path d="M10 20 Q20 8 30 20" stroke="#4FACFE" stroke-width="1.5" fill="none"/>
              <path d="M10 20 Q20 32 30 20" stroke="#00F2FE" stroke-width="1.5" fill="none"/>
              <circle cx="20" cy="20" r="3" fill="#4FACFE"/>
            </svg>
          </div>
          <span class="brand-name">DNS Control</span>
        </div>
        <h1 class="left-title">管理<br/>控制台</h1>
        <p class="left-desc">安全、高效的 DNS 解析管理平台<br/>集中管控所有解析规则与转发策略</p>
        <div class="stats">
          <div class="stat-item">
            <span class="stat-num">99.9%</span>
            <span class="stat-label">可用性</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-num">&lt;1ms</span>
            <span class="stat-label">响应延迟</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-num">全量</span>
            <span class="stat-label">日志记录</span>
          </div>
        </div>
      </div>

      <div class="card-right">
        <h2 class="form-title">欢迎回来</h2>
        <p class="form-subtitle">请登录您的管理账户</p>

        <div class="form-group" :class="{ focused: focusedField === 'username', filled: username }">
          <label>用户名</label>
          <div class="input-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.5"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <input
                v-model="username"
                type="text"
                placeholder="输入用户名"
                @focus="focusedField = 'username'"
                @blur="focusedField = ''"
                @keyup.enter="login"
            />
          </div>
        </div>

        <div class="form-group" :class="{ focused: focusedField === 'password', filled: password }">
          <label>密码</label>
          <div class="input-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none">
              <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="输入密码"
                @focus="focusedField = 'password'"
                @blur="focusedField = ''"
                @keyup.enter="login"
            />
            <button class="eye-btn" @click="showPassword = !showPassword" type="button">
              <svg v-if="!showPassword" viewBox="0 0 24 24" fill="none">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.5"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <transition name="err">
          <div class="error-msg" v-if="error">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
              <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="12" cy="16" r="1" fill="currentColor"/>
            </svg>
            {{ error }}
          </div>
        </transition>

        <button class="login-btn" @click="login" :class="{ loading: isLoading }" :disabled="isLoading">
          <span v-if="!isLoading">登 录</span>
          <span v-else class="spinner"></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CryptoJS from 'crypto-js'
import {login_api} from "@/api/login.js";

const username = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)
const showPassword = ref(false)
const focusedField = ref('')
const router = useRouter()

async function login() {
  if (!username.value || !password.value) {
    error.value = '请输入用户名和密码'
    return
  }
  isLoading.value = true
  error.value = ''
  try {
    const hashedPassword = CryptoJS.SHA256(password.value).toString()
    let data = {
      username: username.value,
      password: hashedPassword
    }
    const resp = await login_api(data)
    if (resp.data.result){
      localStorage.setItem('token', resp.data.data)
      await router.push('/')
    }
  } catch (e) {
    error.value = '用户名或密码错误'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;700&family=Space+Mono:wght@400;700&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.login-wrap {
  position: fixed;
  inset: 0;          /* 等于 top:0; right:0; bottom:0; left:0 */
  display: flex;
  align-items: center;
  justify-content: center;
  background: #080c14;
  font-family: 'Noto Sans SC', sans-serif;
  overflow: hidden;
}

/* 背景网格 */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
      linear-gradient(rgba(79, 172, 254, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(79, 172, 254, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
}

/* 光晕 */
.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
  animation: pulse 6s ease-in-out infinite;
}
.glow-1 {
  width: 500px; height: 500px;
  background: #4FACFE;
  top: -150px; left: -100px;
  animation-delay: 0s;
}
.glow-2 {
  width: 400px; height: 400px;
  background: #00F2FE;
  bottom: -100px; right: -80px;
  animation-delay: 3s;
}
@keyframes pulse {
  0%, 100% { opacity: 0.12; transform: scale(1); }
  50% { opacity: 0.2; transform: scale(1.1); }
}

/* 卡片 */
.login-card {
  display: flex;
  width: 860px;
  min-height: 520px;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid rgba(79, 172, 254, 0.15);
  box-shadow: 0 0 60px rgba(79, 172, 254, 0.08), 0 30px 60px rgba(0,0,0,0.5);
  position: relative;
  z-index: 1;
  animation: cardIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes cardIn {
  from { opacity: 0; transform: translateY(30px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* 左侧 */
.card-left {
  width: 340px;
  flex-shrink: 0;
  background: linear-gradient(145deg, #0d1929 0%, #0a1520 100%);
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(79, 172, 254, 0.1);
  position: relative;
  overflow: hidden;
}
.card-left::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, #4FACFE, #00F2FE);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 48px;
}
.brand-icon svg { width: 36px; height: 36px; }
.brand-name {
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  color: #4FACFE;
  letter-spacing: 0.05em;
}

.left-title {
  font-size: 42px;
  font-weight: 700;
  line-height: 1.2;
  color: #fff;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

.left-desc {
  font-size: 13px;
  color: rgba(255,255,255,0.4);
  line-height: 1.8;
  margin-bottom: auto;
}

.stats {
  display: flex;
  align-items: center;
  gap: 0;
  margin-top: 40px;
  padding: 20px;
  background: rgba(79, 172, 254, 0.05);
  border: 1px solid rgba(79, 172, 254, 0.1);
  border-radius: 12px;
}
.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.stat-num {
  font-family: 'Space Mono', monospace;
  font-size: 15px;
  font-weight: 700;
  color: #4FACFE;
}
.stat-label {
  font-size: 11px;
  color: rgba(255,255,255,0.3);
}
.stat-divider {
  width: 1px;
  height: 30px;
  background: rgba(79, 172, 254, 0.15);
}

/* 右侧 */
.card-right {
  flex: 1;
  background: #0c1118;
  padding: 52px 48px;
  display: flex;
  flex-direction: column;
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
}
.form-subtitle {
  font-size: 13px;
  color: rgba(255,255,255,0.3);
  margin-bottom: 40px;
}

/* 表单 */
.form-group {
  margin-bottom: 20px;
}
.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255,255,255,0.4);
  margin-bottom: 8px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition: color 0.2s;
}
.form-group.focused label {
  color: #4FACFE;
}

.input-wrap {
  display: flex;
  align-items: center;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  padding: 0 14px;
  transition: all 0.2s;
}
.form-group.focused .input-wrap {
  border-color: #4FACFE;
  background: rgba(79, 172, 254, 0.05);
  box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
}

.input-icon {
  width: 16px;
  height: 16px;
  color: rgba(255,255,255,0.25);
  flex-shrink: 0;
  transition: color 0.2s;
}
.form-group.focused .input-icon {
  color: #4FACFE;
}

.input-wrap input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  padding: 14px 10px;
  font-size: 14px;
  color: #fff;
  font-family: 'Noto Sans SC', sans-serif;
}
.input-wrap input::placeholder {
  color: rgba(255,255,255,0.2);
}

.eye-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  color: rgba(255,255,255,0.25);
  display: flex;
  align-items: center;
  transition: color 0.2s;
}
.eye-btn:hover { color: rgba(255,255,255,0.6); }
.eye-btn svg { width: 16px; height: 16px; }

/* 错误提示 */
.error-msg {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #ff6b6b;
  margin-bottom: 12px;
  padding: 10px 14px;
  background: rgba(255, 107, 107, 0.08);
  border: 1px solid rgba(255, 107, 107, 0.2);
  border-radius: 8px;
}
/* 动画 */
.err-enter-active, .err-leave-active {
  transition: all 0.25s ease;
}
.err-enter-from, .err-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}.error-msg svg { width: 14px; height: 14px; flex-shrink: 0; }

/* 登录按钮 */
.login-btn {
  width: 100%;
  padding: 15px;
  margin-top: 12px;
  background: linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%);
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  color: #080c14;
  cursor: pointer;
  letter-spacing: 0.1em;
  font-family: 'Noto Sans SC', sans-serif;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50px;
}
.login-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(79, 172, 254, 0.4);
}
.login-btn:active:not(:disabled) {
  transform: translateY(0);
}
.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* 加载动画 */
.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(8, 12, 20, 0.3);
  border-top-color: #080c14;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>