<template>
  <div class="avoid-view">
    <h2 class="page-title">不适合清单</h2>
    <p class="page-subtitle">记录那些你确定不适合自己的方向 —— 认识「不适合什么」和认识「适合什么」同样重要。</p>

    <!-- Add Form -->
    <div class="add-card">
      <div class="add-form">
        <input
          v-model="form.name"
          class="form-input"
          placeholder="输入技能或职业名称..."
          maxlength="50"
          @keydown.enter="handleAdd"
        />
        <select v-model="form.type" class="form-select">
          <option value="skill">技能</option>
          <option value="career">职业</option>
        </select>
        <input
          v-model="form.reason"
          class="form-input form-reason"
          placeholder="原因（可选）"
          maxlength="500"
          @keydown.enter="handleAdd"
        />
        <button class="btn-add" @click="handleAdd" :disabled="addLoading || !form.name.trim()">
          {{ addLoading ? '添加中...' : '添加' }}
        </button>
      </div>
    </div>

    <!-- List -->
    <div v-if="items.length > 0" class="avoid-list">
      <div
        v-for="item in items"
        :key="item.id"
        class="avoid-card"
      >
        <div class="avoid-info">
          <div class="avoid-header">
            <span class="avoid-name">{{ item.name }}</span>
            <span class="avoid-type" :class="item.type">
              {{ item.type === 'skill' ? '技能' : '职业' }}
            </span>
          </div>
          <p v-if="item.reason" class="avoid-reason">{{ item.reason }}</p>
        </div>
        <button class="btn-delete" @click="confirmDelete(item)" title="移除">
          ✕
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <p>清单还是空的。把你确定不适合的方向记下来，避免在错误的路上浪费精力。</p>
    </div>

    <!-- Confirm Dialog -->
    <div v-if="deleteTarget" class="confirm-overlay" @click.self="deleteTarget = null">
      <div class="confirm-dialog">
        <p>确定要移除「{{ deleteTarget.name }}」吗？</p>
        <div class="confirm-actions">
          <button class="btn-cancel" @click="deleteTarget = null">取消</button>
          <button class="btn-confirm-delete" @click="doDelete" :disabled="deleteLoading">
            {{ deleteLoading ? '删除中...' : '确认移除' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { avoidApi } from '@/api/avoid';
import type { AvoidItem } from '@growthpath/shared';

const items = ref<AvoidItem[]>([]);
const addLoading = ref(false);
const deleteLoading = ref(false);
const deleteTarget = ref<AvoidItem | null>(null);

const form = reactive({
  name: '',
  type: 'skill' as 'skill' | 'career',
  reason: '',
});

async function loadItems() {
  try {
    const res = await avoidApi.listMine();
    items.value = res.data.data ?? [];
  } catch (err) {
    console.error('Failed to load avoid items:', err);
  }
}

async function handleAdd() {
  if (!form.name.trim() || addLoading.value) return;
  addLoading.value = true;
  try {
    await avoidApi.create({
      name: form.name.trim(),
      type: form.type,
      reason: form.reason.trim() || undefined,
    });
    form.name = '';
    form.reason = '';
    await loadItems();
  } catch (err: any) {
    const msg = err?.response?.data?.error?.message || '添加失败，请重试';
    alert(msg);
  } finally {
    addLoading.value = false;
  }
}

function confirmDelete(item: AvoidItem) {
  deleteTarget.value = item;
}

async function doDelete() {
  if (!deleteTarget.value || deleteLoading.value) return;
  deleteLoading.value = true;
  try {
    await avoidApi.remove(deleteTarget.value.id);
    items.value = items.value.filter((i) => i.id !== deleteTarget.value!.id);
    deleteTarget.value = null;
  } catch (err) {
    alert('删除失败，请重试');
  } finally {
    deleteLoading.value = false;
  }
}

onMounted(() => {
  loadItems();
});
</script>

<style scoped lang="scss">
.avoid-view {
  max-width: 680px;
  margin: 0 auto;
}

.page-title {
  font-family: var(--font-display);
  font-size: 28px;
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--color-text-secondary);
  font-size: 15px;
  margin-bottom: 32px;
  line-height: 1.6;
}

/* Add Card */
.add-card {
  margin-bottom: 24px;
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.add-form {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.form-input {
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  outline: none;
  flex: 1;
  min-width: 140px;

  &:focus {
    border-color: var(--color-primary);
  }
}

.form-reason {
  flex: 2;
  min-width: 160px;
}

.form-select {
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: var(--color-primary);
  }
}

.btn-add {
  padding: 10px 20px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;

  &:hover { background: var(--color-primary-dark); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

/* Avoid List */
.avoid-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.avoid-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color 0.15s;

  &:hover {
    border-color: var(--color-avoid);
  }
}

.avoid-info {
  flex: 1;
  min-width: 0;
}

.avoid-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.avoid-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-text);
}

.avoid-type {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
  text-transform: uppercase;

  &.skill { background: #E3ECF0; color: var(--color-earn); }
  &.career { background: #E8EFE3; color: var(--color-core); }
}

.avoid-reason {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.5;
  margin: 0;
}

.btn-delete {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 6px;
  background: none;
  color: var(--color-text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: var(--color-avoid);
    color: var(--color-avoid);
    background: #F5E3E3;
  }
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 40px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);

  p {
    color: var(--color-text-secondary);
    font-size: 14px;
    line-height: 1.6;
  }
}

/* Confirm Dialog */
.confirm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.confirm-dialog {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 28px 32px;
  width: 360px;
  max-width: 90vw;

  p {
    font-size: 15px;
    color: var(--color-text);
    margin: 0 0 20px;
    line-height: 1.5;
  }
}

.confirm-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn-cancel {
  padding: 8px 20px;
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--color-text-secondary);
  cursor: pointer;

  &:hover { border-color: var(--color-primary); color: var(--color-primary); }
}

.btn-confirm-delete {
  padding: 8px 20px;
  background: var(--color-avoid);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  cursor: pointer;

  &:hover { background: #9B4B4B; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}
</style>
