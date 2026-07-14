<template>
  <div class="welcome-view">
    <h2 class="page-title">发现你的方向</h2>
    <p class="page-subtitle">基于「擅长 x 喜欢」双轴模型，了解自己的核心竞争力和真正值得投入的方向。</p>

    <div class="quadrant-grid">
      <div class="quadrant-card core">
        <h3>擅长 + 喜欢</h3>
        <p class="label">核心竞争力区</p>
        <p>重点深耕，这是你的事业核心</p>
      </div>
      <div class="quadrant-card earn">
        <h3>擅长 + 不喜欢</h3>
        <p class="label">谋生技能区</p>
        <p>可以变现，需评估是否长期做</p>
      </div>
      <div class="quadrant-card grow">
        <h3>喜欢 + 不擅长</h3>
        <p class="label">潜力发展区</p>
        <p>持续学习，热情是燃料</p>
      </div>
      <div class="quadrant-card avoid">
        <h3>不擅长 + 不喜欢</h3>
        <p class="label">规避区</p>
        <p>及早识别，释放精力</p>
      </div>
    </div>

    <button class="cta-button" @click="startAssessment">开始技能评测</button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useModalStore } from '@/stores/modal';

const router = useRouter();
const authStore = useAuthStore();
const modalStore = useModalStore();

function startAssessment() {
  if (authStore.isLoggedIn) {
    router.push('/assessment');
  } else {
    // Show login modal; after login, redirect to assessment
    modalStore.requireLogin('/assessment');
  }
}
</script>

<style scoped lang="scss">
.welcome-view {
  max-width: 680px;
  margin: 0 auto;
}

.page-title {
  font-size: 28px;
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--color-text-secondary);
  font-size: 15px;
  margin-bottom: 32px;
}

.quadrant-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 32px;
}

.quadrant-card {
  padding: 20px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);

  h3 { font-size: 16px; margin-bottom: 2px; }

  .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
    font-weight: 500;
  }

  p { font-size: 13px; color: var(--color-text-secondary); }

  &.core { border-color: var(--color-core); .label { color: var(--color-core); } }
  &.earn { border-color: var(--color-earn); .label { color: var(--color-earn); } }
  &.grow { border-color: var(--color-grow); .label { color: var(--color-grow); } }
  &.avoid { border-color: var(--color-avoid); .label { color: var(--color-avoid); } }
}

.cta-button {
  display: inline-block;
  padding: 14px 32px;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-size: 15px;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: var(--color-primary-dark);
  }
}
</style>
