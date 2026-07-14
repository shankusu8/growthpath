<template>
  <div class="assessment-view">
    <!-- Start Screen -->
    <div v-if="phase === 'start'" class="start-card">
      <h2 class="page-title">技能评测</h2>
      <p class="page-subtitle">
        120 道行为描述题，覆盖五大技能领域。对每道题从「熟练度」和「喜欢度」两个维度打分，帮你找到真正擅长且热爱的方向。
      </p>

      <!-- Resume Banner -->
      <div v-if="hasIncompleteAssessment" class="resume-banner">
        <p>你有一个未完成的评测，已完成 {{ incompleteProgress?.answered ?? 0 }}/120 题</p>
        <div class="resume-actions">
          <button class="btn-resume" @click="resumeAssessment" :disabled="loading">
            {{ loading ? '恢复中...' : '继续上次评测' }}
          </button>
          <button class="btn-new" @click="startFresh" :disabled="loading">
            重新开始
          </button>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <span class="info-count">120</span>
          <span class="info-label">行为描述题</span>
        </div>
        <div class="info-item">
          <span class="info-count">5</span>
          <span class="info-label">技能大类</span>
        </div>
        <div class="info-item">
          <span class="info-count">40</span>
          <span class="info-label">细分技能</span>
        </div>
      </div>
      <p class="hint">约需 15-20 分钟 · 随时自动保存 · 跟着直觉走即可</p>
      <button v-if="!hasIncompleteAssessment" class="btn-primary" @click="startAssessment" :disabled="loading">
        {{ loading ? '创建评测中...' : '开始评测' }}
      </button>
    </div>

    <!-- Loading -->
    <div v-else-if="phase === 'loading'" class="loading-state">
      <p>正在加载题目...</p>
      <div class="loading-dot"></div>
    </div>

    <!-- Assessment Area -->
    <div v-else-if="phase === 'assessing'" class="assessment-area">
      <!-- Category Tabs -->
      <div class="category-tabs">
        <button
          v-for="cat in categoryList"
          :key="cat.id"
          class="cat-tab"
          :class="{ active: cat.id === currentCategoryId }"
          @click="jumpToCategory(cat.id)"
        >
          <span class="cat-name">{{ cat.name }}</span>
          <span class="cat-progress">{{ getCategoryProgress(cat.id) }}%</span>
        </button>
      </div>

      <!-- Progress Bar -->
      <div class="progress-bar-wrap">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>
        <span class="progress-text">{{ answeredCount }} / {{ statements.length }}</span>
      </div>

      <!-- Keyboard Hint -->
      <div class="keyboard-hint">
        <span title="熟练度 1-5">按 1-5 打分熟练度</span>
        <span class="hint-sep">·</span>
        <span title="喜欢度 1-5">Shift+1-5 打分喜欢度</span>
        <span class="hint-sep">·</span>
        <span title="上一题/下一题">← → 切换题目</span>
        <span class="hint-sep">·</span>
        <span title="下一题或完成">Enter 下一题</span>
      </div>

      <!-- Statement Card -->
      <div class="statement-card">
        <div class="card-category-badge">
          {{ currentCategory?.name }}
        </div>
        <p class="card-index">第 {{ currentIndex + 1 }} 题</p>
        <p class="card-text">{{ currentStatement.text }}</p>

        <!-- Proficiency Rating -->
        <div class="rating-section">
          <p class="rating-label">熟练度</p>
          <div class="rating-options">
            <button
              v-for="level in proficiencyLevels"
              :key="'p-'+level.value"
              class="rating-btn"
              :class="{
                selected: currentAnswer?.proficiency === level.value,
                hover: hoveredProficiency === level.value,
              }"
              @click="setProficiency(level.value)"
              @mouseenter="hoveredProficiency = level.value"
              @mouseleave="hoveredProficiency = null"
            >
              <span class="rating-num">{{ level.value }}</span>
              <span class="rating-text">{{ level.label }}</span>
            </button>
          </div>
        </div>

        <!-- Enjoyment Rating -->
        <div class="rating-section">
          <p class="rating-label">喜欢度</p>
          <div class="rating-options">
            <button
              v-for="level in enjoymentLevels"
              :key="'e-'+level.value"
              class="rating-btn"
              :class="{
                selected: currentAnswer?.enjoyment === level.value,
                hover: hoveredEnjoyment === level.value,
              }"
              @click="setEnjoyment(level.value)"
              @mouseenter="hoveredEnjoyment = level.value"
              @mouseleave="hoveredEnjoyment = null"
            >
              <span class="rating-num">{{ level.value }}</span>
              <span class="rating-text">{{ level.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <div class="card-nav">
        <button
          class="btn-nav"
          :disabled="currentIndex === 0"
          @click="goTo(currentIndex - 1)"
        >
          ← 上一题
        </button>
        <span class="nav-hint" v-if="savingState === 'saving'">保存中...</span>
        <span class="nav-hint saved" v-else-if="savingState === 'saved'">已保存</span>
        <span class="nav-hint" v-else-if="!currentAnswer">请打分后继续</span>
        <button
          v-if="answeredCount >= statements.length"
          class="btn-nav btn-complete"
          @click="finishAssessment"
          :disabled="completing"
        >
          {{ completing ? '计算报告中...' : '完成评测 →' }}
        </button>
        <button
          v-else
          class="btn-nav"
          @click="goTo(currentIndex + 1)"
        >
          下一题 →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAssessmentStore } from '@/stores/assessment';
import { useAuthStore } from '@/stores/auth';
import { skillApi } from '@/api/skill';
import type { BehavioralStatement, SkillCategory } from '@growthpath/shared';

const router = useRouter();
const assessmentStore = useAssessmentStore();
const authStore = useAuthStore();

// Phases: start | loading | assessing
const phase = ref<'start' | 'loading' | 'assessing'>('start');
const loading = ref(false);
const completing = ref(false);
const savingState = ref<'idle' | 'saving' | 'saved'>('idle');

// Data
const statements = ref<BehavioralStatement[]>([]);
const categories = ref<SkillCategory[]>([]);
const currentIndex = ref(0);
const answers = reactive<Record<string, { proficiency: 1|2|3|4|5; enjoyment: 1|2|3|4|5 }>>({});

// Hover state for rating options
const hoveredProficiency = ref<number | null>(null);
const hoveredEnjoyment = ref<number | null>(null);

// Incomplete assessment resume
const hasIncompleteAssessment = ref(false);
const incompleteProgress = ref<{ answered: number; total: number } | null>(null);

// Rating levels
const proficiencyLevels = [
  { value: 1 as const, label: '新手' },
  { value: 2 as const, label: '了解' },
  { value: 3 as const, label: '掌握' },
  { value: 4 as const, label: '熟练' },
  { value: 5 as const, label: '精通' },
];
const enjoymentLevels = [
  { value: 1 as const, label: '厌恶' },
  { value: 2 as const, label: '无感' },
  { value: 3 as const, label: '还行' },
  { value: 4 as const, label: '喜欢' },
  { value: 5 as const, label: '热爱' },
];

// Computed
const currentStatement = computed(() => statements.value[currentIndex.value]);
const currentCategoryId = computed(() => currentStatement.value?.categoryId ?? '');
const currentCategory = computed(() =>
  categories.value.find((c) => c.id === currentCategoryId.value),
);
const currentAnswer = computed(() => answers[currentStatement.value?.id] ?? null);
const answeredCount = computed(() => Object.keys(answers).length);
const progressPercent = computed(() =>
  statements.value.length > 0
    ? Math.round((answeredCount.value / statements.value.length) * 100)
    : 0,
);

const categoryList = computed(() =>
  categories.value.map((cat) => {
    const stmts = statements.value.filter((s) => s.categoryId === cat.id);
    const answered = stmts.filter((s) => answers[s.id]).length;
    return {
      ...cat,
      progress: stmts.length > 0 ? Math.round((answered / stmts.length) * 100) : 0,
    };
  }),
);

function getCategoryProgress(catId: string): number {
  return categoryList.value.find((c) => c.id === catId)?.progress ?? 0;
}

// ---- Load shared data (statements + categories) ----
async function loadSharedData() {
  const [catRes, stmtRes] = await Promise.all([
    skillApi.getCategories(),
    skillApi.getStatements(),
  ]);
  categories.value = catRes.data.data ?? [];
  statements.value = stmtRes.data.data ?? [];
}

// ---- Check for existing incomplete assessment ----
async function checkExisting() {
  await assessmentStore.fetchExisting();
  const incomplete = assessmentStore.getIncompleteAssessment();
  if (incomplete) {
    hasIncompleteAssessment.value = true;
    // Preload progress
    try {
      const res = await assessmentStore.loadProgressWithAnswers();
      // get progress count from the response (stored in store state)
    } catch { /* ignore */ }
  }
}

// ---- Start / Resume ----
async function startAssessment() {
  loading.value = true;
  try {
    await loadSharedData();
    await assessmentStore.createAssessment();
    phase.value = 'assessing';
    currentIndex.value = 0;
    // Clear any stale answers
    Object.keys(answers).forEach((k) => delete answers[k]);
  } catch (err) {
    console.error('Failed to start assessment:', err);
    alert('创建评测失败，请确保已登录');
  } finally {
    loading.value = false;
  }
}

async function startFresh() {
  hasIncompleteAssessment.value = false;
  await startAssessment();
}

async function resumeAssessment() {
  loading.value = true;
  try {
    await loadSharedData();

    const incomplete = assessmentStore.getIncompleteAssessment();
    if (!incomplete) {
      await startAssessment();
      return;
    }

    await assessmentStore.resumeAssessment(incomplete.id);

    // Restore saved answers to local state
    for (const a of assessmentStore.savedAnswers) {
      answers[a.statementId] = {
        proficiency: a.proficiency as 1|2|3|4|5,
        enjoyment: a.enjoyment as 1|2|3|4|5,
      };
    }

    // Find first unanswered question
    const firstUnanswered = statements.value.findIndex((s) => !answers[s.id]);
    currentIndex.value = firstUnanswered >= 0 ? firstUnanswered : 0;
    phase.value = 'assessing';
  } catch (err) {
    console.error('Failed to resume:', err);
    alert('恢复评测失败，请重试');
  } finally {
    loading.value = false;
  }
}

// ---- Rating actions ----
function setProficiency(value: 1 | 2 | 3 | 4 | 5) {
  const stmtId = currentStatement.value.id;
  if (!stmtId) return;

  if (!answers[stmtId]) {
    answers[stmtId] = { proficiency: value, enjoyment: 3 };
  } else {
    answers[stmtId].proficiency = value;
  }
  saveAnswer(stmtId);
}

function setEnjoyment(value: 1 | 2 | 3 | 4 | 5) {
  const stmtId = currentStatement.value.id;
  if (!stmtId) return;

  if (!answers[stmtId]) {
    answers[stmtId] = { proficiency: 3, enjoyment: value };
  } else {
    answers[stmtId].enjoyment = value;
  }
  saveAnswer(stmtId);
}

async function saveAnswer(stmtId: string) {
  const answer = answers[stmtId];
  if (!answer || !assessmentStore.currentAssessmentId) return;

  savingState.value = 'saving';
  try {
    await assessmentStore.submitStatement(stmtId, answer.proficiency, answer.enjoyment);
    savingState.value = 'saved';
  } catch {
    savingState.value = 'idle';
  }
}

// ---- Navigation ----
function goTo(index: number) {
  if (index >= 0 && index < statements.value.length) {
    currentIndex.value = index;
    savingState.value = 'idle';
    window.scrollTo({ top: 200, behavior: 'smooth' });
  }
}

function jumpToCategory(catId: string) {
  const firstIdx = statements.value.findIndex((s) => s.categoryId === catId);
  if (firstIdx >= 0) {
    goTo(firstIdx);
  }
}

async function finishAssessment() {
  if (!assessmentStore.currentAssessmentId) return;
  completing.value = true;
  try {
    await assessmentStore.completeAssessment();
    router.push('/report');
  } catch (err) {
    console.error('Failed to complete assessment:', err);
    alert('提交评测失败，请重试');
  } finally {
    completing.value = false;
  }
}

// ---- Keyboard shortcuts ----
function onKeydown(e: KeyboardEvent) {
  if (phase.value !== 'assessing') return;

  // Ignore if user is typing in an input
  if ((e.target as HTMLElement)?.tagName === 'INPUT') return;

  const key = e.key;

  // 1-5: proficiency rating
  if (key >= '1' && key <= '5' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    setProficiency(Number(key) as 1|2|3|4|5);
    return;
  }

  // Shift+1-5: enjoyment rating
  if (e.shiftKey && key >= '1' && key <= '5' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    setEnjoyment(Number(key) as 1|2|3|4|5);
    return;
  }

  // ArrowLeft: prev
  if (key === 'ArrowLeft' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    if (currentIndex.value > 0) goTo(currentIndex.value - 1);
    return;
  }

  // ArrowRight: next
  if (key === 'ArrowRight' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    if (currentIndex.value < statements.value.length - 1) goTo(currentIndex.value + 1);
    return;
  }

  // Enter: next or complete
  if (key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    if (answeredCount.value >= statements.value.length) {
      finishAssessment();
    } else {
      goTo(currentIndex.value + 1);
    }
    return;
  }
}

// ---- Lifecycle ----
onMounted(async () => {
  if (!authStore.isLoggedIn) {
    router.push('/');
    return;
  }

  await checkExisting();

  // Listen for keyboard
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped lang="scss">
.assessment-view {
  max-width: 780px;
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

.hint {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: 24px;
}

/* Start Screen */
.start-card {
  text-align: center;
  padding: 60px 40px;
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

/* Resume Banner */
.resume-banner {
  margin-bottom: 28px;
  padding: 20px 24px;
  background: var(--color-primary-light);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-lg);
  text-align: center;

  p {
    font-size: 14px;
    color: var(--color-primary);
    margin: 0 0 16px;
    font-weight: 500;
  }
}

.resume-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn-resume {
  padding: 12px 32px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;

  &:hover { background: var(--color-primary-dark); }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
}

.btn-new {
  padding: 12px 24px;
  background: none;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  cursor: pointer;

  &:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

.info-grid {
  display: flex;
  justify-content: center;
  gap: 48px;
  margin-bottom: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.info-count {
  font-family: var(--font-display);
  font-size: 36px;
  color: var(--color-primary);
  font-weight: 700;
}

.info-label {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.btn-primary {
  padding: 14px 40px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover { background: var(--color-primary-dark); }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
}

/* Loading */
.loading-state {
  text-align: center;
  padding: 80px 40px;

  p {
    color: var(--color-text-secondary);
    font-size: 15px;
  }
}

.loading-dot {
  width: 8px;
  height: 8px;
  margin: 16px auto 0;
  background: var(--color-primary);
  border-radius: 50%;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}

/* Keyboard hint */
.keyboard-hint {
  display: flex;
  justify-content: center;
  gap: 0;
  font-size: 11px;
  color: var(--color-text-secondary);
  padding: 0 4px;

  span { padding: 0 2px; }
  .hint-sep { padding: 0 6px; opacity: 0.4; }
}

/* Assessment Area */
.assessment-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Category Tabs */
.category-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.cat-tab {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: all 0.15s;

  .cat-name {
    font-size: 13px;
    font-weight: 500;
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .cat-progress {
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-top: 2px;
  }

  &:hover {
    border-color: var(--color-primary-light);
  }

  &.active {
    border-color: var(--color-primary);
    background: var(--color-primary-light);

    .cat-name { color: var(--color-primary); }
    .cat-progress { color: var(--color-primary); }
  }
}

/* Progress Bar */
.progress-bar-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: var(--color-bg);
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 3px;
  transition: width 0.4s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

/* Statement Card */
.statement-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 40px 36px;
  text-align: center;
}

.card-category-badge {
  display: inline-block;
  font-size: 12px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 4px 12px;
  border-radius: 20px;
  margin-bottom: 16px;
  font-weight: 500;
}

.card-index {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: 16px;
}

.card-text {
  font-family: var(--font-display);
  font-size: 20px;
  color: var(--color-text);
  line-height: 1.6;
  margin-bottom: 40px;
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
}

/* Rating Section */
.rating-section {
  margin-bottom: 28px;

  &:last-child { margin-bottom: 0; }
}

.rating-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-secondary);
  margin-bottom: 12px;
}

.rating-options {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.rating-btn {
  flex: 1;
  max-width: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: all 0.15s;

  .rating-num {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 700;
    color: var(--color-text-secondary);
  }

  .rating-text {
    font-size: 11px;
    color: var(--color-text-secondary);
  }

  &:hover, &.hover {
    border-color: var(--color-primary-light);
    background: var(--color-primary-light);
  }

  &.selected {
    border-color: var(--color-primary);
    background: var(--color-primary-light);

    .rating-num { color: var(--color-primary); }
    .rating-text { color: var(--color-primary); font-weight: 500; }
  }
}

/* Navigation */
.card-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 4px;
}

.btn-nav {
  padding: 10px 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

.btn-complete {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);

  &:hover:not(:disabled) {
    background: var(--color-primary-dark);
    border-color: var(--color-primary-dark);
    color: white;
  }
}

.nav-hint {
  font-size: 12px;
  color: var(--color-text-secondary);
  font-style: italic;

  &.saved {
    color: var(--color-core);
    font-style: normal;
  }
}
</style>
