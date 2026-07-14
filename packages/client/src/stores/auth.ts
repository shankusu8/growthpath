import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth';
import type { UserPublicInfo } from '@growthpath/shared';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserPublicInfo | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);

  const isLoggedIn = computed(() => !!accessToken.value && !!user.value);

  // Restore from localStorage
  function init() {
    const stored = localStorage.getItem('gp_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        user.value = parsed.user;
        accessToken.value = parsed.accessToken;
        refreshToken.value = parsed.refreshToken;
      } catch {
        clear();
      }
    }
  }

  function persist() {
    localStorage.setItem(
      'gp_auth',
      JSON.stringify({
        user: user.value,
        accessToken: accessToken.value,
        refreshToken: refreshToken.value,
      }),
    );
  }

  function clear() {
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;
    localStorage.removeItem('gp_auth');
  }

  async function register(email: string, password: string, nickname: string) {
    const res = await authApi.register({ email, password, nickname });
    user.value = res.data.data?.user ?? null;
    accessToken.value = res.data.data?.accessToken ?? null;
    refreshToken.value = res.data.data?.refreshToken ?? null;
    persist();
  }

  async function login(email: string, password: string) {
    const res = await authApi.login({ email, password });
    user.value = res.data.data?.user ?? null;
    accessToken.value = res.data.data?.accessToken ?? null;
    refreshToken.value = res.data.data?.refreshToken ?? null;
    persist();
  }

  async function logout() {
    try {
      if (refreshToken.value) {
        await authApi.logout({ refreshToken: refreshToken.value });
      }
    } catch {
      // Ignore logout errors
    }
    clear();
  }

  init();

  return {
    user,
    accessToken,
    refreshToken,
    isLoggedIn,
    init,
    register,
    login,
    logout,
  };
});
