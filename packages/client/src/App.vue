<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <h1>GrowthPath</h1>
        <p>发现你的方向</p>
      </div>
      <nav class="sidebar-nav">
        <router-link to="/" class="nav-item">首页</router-link>
        <router-link to="/assessment" class="nav-item">技能评测</router-link>
        <router-link to="/report" class="nav-item">分析报告</router-link>
        <router-link to="/avoid" class="nav-item">不适合清单</router-link>
      </nav>
      <div class="sidebar-user">
        <template v-if="authStore.isLoggedIn">
          <span class="user-avatar">{{ authStore.user?.nickname?.[0] || 'U' }}</span>
          <span class="user-name">{{ authStore.user?.nickname }}</span>
          <button class="btn-logout" @click="authStore.logout()">退出</button>
        </template>
        <button v-else class="btn-login" @click="modalStore.requireLogin()">登录 / 注册</button>
      </div>
    </aside>

    <main class="main-content">
      <router-view />
    </main>

    <!-- Auth Modal -->
    <div v-if="modalStore.showAuthModal" class="auth-overlay" @click.self="modalStore.closeAuthModal()">
      <div class="auth-modal">
        <h2>{{ isRegister ? '注册' : '登录' }}</h2>
        <form @submit.prevent="handleAuth">
          <div v-if="isRegister" class="form-group">
            <label>昵称</label>
            <input v-model="authForm.nickname" type="text" required maxlength="20" />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input v-model="authForm.email" type="email" required />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input v-model="authForm.password" type="password" required minlength="8" />
          </div>
          <div v-if="isRegister" class="form-group">
            <label>确认密码</label>
            <input v-model="authForm.confirmPassword" type="password" required minlength="8" />
          </div>
          <p v-if="authError" class="error-text">{{ authError }}</p>
          <button type="submit" class="btn-primary" :disabled="authLoading">
            {{ authLoading ? '处理中...' : (isRegister ? '注册' : '登录') }}
          </button>
          <button type="button" class="btn-demo" @click="demoLogin">体验账号</button>
        </form>
        <p class="switch-text">
          {{ isRegister ? '已有账号？' : '没有账号？' }}
          <a href="#" @click.prevent="isRegister = !isRegister; authError = ''">
            {{ isRegister ? '去登录' : '去注册' }}
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useModalStore } from '@/stores/modal';

const authStore = useAuthStore();
const modalStore = useModalStore();

const isRegister = ref(false);
const authLoading = ref(false);
const authError = ref('');

const authForm = reactive({
  email: '',
  password: '',
  nickname: '',
  confirmPassword: '',
});

async function handleAuth() {
  authError.value = '';

  if (isRegister.value && authForm.password !== authForm.confirmPassword) {
    authError.value = '两次密码不一致';
    return;
  }

  authLoading.value = true;
  try {
    if (isRegister.value) {
      await authStore.register(authForm.email, authForm.password, authForm.nickname);
    } else {
      await authStore.login(authForm.email, authForm.password);
    }
    resetForm();
    // Navigate to pending path if any
    modalStore.onLoginSuccess();
  } catch (err: any) {
    authError.value = err?.response?.data?.error?.message || '操作失败，请重试';
  } finally {
    authLoading.value = false;
  }
}

async function demoLogin() {
  authError.value = '';
  authLoading.value = true;
  try {
    authForm.email = 'demo@growthpath.app';
    authForm.password = 'Demo1234!';
    authForm.nickname = '体验用户';
    await authStore.register(authForm.email, authForm.password, authForm.nickname).catch(() => {
      return authStore.login(authForm.email, authForm.password);
    });
    resetForm();
    modalStore.onLoginSuccess();
  } catch (err: any) {
    authError.value = '体验账号不可用，请手动注册';
  } finally {
    authLoading.value = false;
  }
}

function resetForm() {
  authForm.email = '';
  authForm.password = '';
  authForm.nickname = '';
  authForm.confirmPassword = '';
  isRegister.value = false;
  authError.value = '';
}
</script>

<style scoped lang="scss">
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: 'DM Sans', system-ui, sans-serif;
}

.sidebar {
  width: 240px;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  padding: 24px 0;

  &-brand {
    padding: 0 24px 20px;
    border-bottom: 1px solid var(--color-border);

    h1 {
      font-family: 'Fraunces', serif;
      font-size: 22px;
      color: var(--color-primary);
      margin: 0;
    }

    p {
      font-size: 12px;
      color: var(--color-text-secondary);
      margin: 4px 0 0;
    }
  }

  &-nav {
    flex: 1;
    padding: 12px 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &-user {
    padding: 16px 24px;
    border-top: 1px solid var(--color-border);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
}

.nav-item {
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: all 0.15s;

  &:hover {
    background: var(--color-bg);
    color: var(--color-text);
  }

  &.router-link-exact-active {
    background: var(--color-primary-light);
    color: var(--color-primary);
    font-weight: 500;
  }
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.user-name {
  font-size: 13px;
  color: var(--color-text);
}

.btn-logout, .btn-login {
  font-size: 12px;
  color: var(--color-text-secondary);
  background: none;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 4px 10px;
  cursor: pointer;

  &:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }
}

.main-content {
  flex: 1;
  padding: 32px 40px;
  overflow-y: auto;
}

/* Auth Modal */
.auth-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.auth-modal {
  background: var(--color-surface);
  border-radius: 16px;
  padding: 32px;
  width: 400px;
  max-width: 90vw;

  h2 {
    font-family: 'Fraunces', serif;
    font-size: 20px;
    margin: 0 0 20px;
  }

  .form-group {
    margin-bottom: 14px;

    label {
      display: block;
      font-size: 12px;
      color: var(--color-text-secondary);
      margin-bottom: 4px;
    }

    input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      font-size: 14px;
      outline: none;

      &:focus {
        border-color: var(--color-primary);
      }
    }
  }
}

.error-text {
  color: var(--color-avoid);
  font-size: 13px;
  margin: 8px 0;
}

.btn-primary {
  width: 100%;
  padding: 12px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  margin-top: 8px;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.btn-demo {
  width: 100%;
  padding: 10px;
  background: none;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 13px;
  color: var(--color-text-secondary);
  cursor: pointer;
  margin-top: 8px;

  &:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }
}

.switch-text {
  text-align: center;
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 16px;

  a {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: 500;
  }
}
</style>
