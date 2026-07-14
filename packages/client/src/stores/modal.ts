import { ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { useRouter } from 'vue-router';

/**
 * Global auth modal state — decoupled from App.vue so router guard
 * and any component can trigger the login modal + pending redirect.
 */
export const useModalStore = defineStore('modal', () => {
  const showAuthModal = ref(false);
  const pendingPath = ref<string | null>(null);

  /** Open login modal. If path is provided, navigate there after login succeeds. */
  function requireLogin(path?: string) {
    if (path) pendingPath.value = path;
    showAuthModal.value = true;
  }

  /** Close modal and clear pending redirect */
  function closeAuthModal() {
    showAuthModal.value = false;
  }

  /**
   * Called after login/register succeeds.
   * Navigates to the pending path if one was saved, then clears it.
   */
  function onLoginSuccess() {
    showAuthModal.value = false;
    const target = pendingPath.value;
    pendingPath.value = null;
    if (target) {
      // Use router push via dynamic import to avoid circular deps
      const router = useRouter();
      router.push(target).catch(() => {});
    }
  }

  function clearPending() {
    pendingPath.value = null;
  }

  return {
    showAuthModal,
    pendingPath,
    requireLogin,
    closeAuthModal,
    onLoginSuccess,
    clearPending,
  };
});
