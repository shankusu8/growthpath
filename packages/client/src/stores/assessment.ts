import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { AssessmentMode } from '@growthpath/shared';
import type { SkillRating, AssessmentReport, AnswerEntry, Assessment as AssessmentRecord } from '@growthpath/shared';
import { assessmentApi } from '@/api/assessment';

export const useAssessmentStore = defineStore('assessment', () => {
  const currentAssessmentId = ref<string | null>(null);
  const answeredCount = ref(0);
  const totalCount = ref(120);
  const report = ref<AssessmentReport | null>(null);
  const loading = ref(false);
  const savedAnswers = ref<AnswerEntry[]>([]);
  const existingAssessments = ref<AssessmentRecord[]>([]);

  const progress = computed(() =>
    totalCount.value > 0 ? Math.round((answeredCount.value / totalCount.value) * 100) : 0,
  );

  const hasIncompleteAssessment = computed(() =>
    existingAssessments.value.some((a) => !a.completedAt),
  );

  async function fetchExisting() {
    try {
      const res = await assessmentApi.listMine();
      existingAssessments.value = res.data.data ?? [];
    } catch {
      // Silently fail if not logged in
    }
  }

  function getIncompleteAssessment(): AssessmentRecord | null {
    return existingAssessments.value.find((a) => !a.completedAt) ?? null;
  }

  async function createAssessment() {
    loading.value = true;
    try {
      const res = await assessmentApi.create({ mode: AssessmentMode.QUICK });
      currentAssessmentId.value = res.data.data?.assessmentId ?? null;
      answeredCount.value = 0;
      savedAnswers.value = [];
      report.value = null;
    } finally {
      loading.value = false;
    }
  }

  async function resumeAssessment(assessmentId: string) {
    currentAssessmentId.value = assessmentId;
    await loadProgressWithAnswers();
  }

  async function submitStatement(
    statementId: string,
    proficiency: 1 | 2 | 3 | 4 | 5,
    enjoyment: 1 | 2 | 3 | 4 | 5,
  ) {
    if (!currentAssessmentId.value) return;
    const res = await assessmentApi.submitStatement(currentAssessmentId.value, {
      statementId,
      proficiency,
      enjoyment,
    });
    answeredCount.value = res.data.data?.answered ?? 0;
    totalCount.value = res.data.data?.total ?? 120;

    // Update local answers cache
    const idx = savedAnswers.value.findIndex((a) => a.statementId === statementId);
    if (idx >= 0) {
      savedAnswers.value[idx] = { statementId, proficiency, enjoyment };
    } else {
      savedAnswers.value.push({ statementId, proficiency, enjoyment });
    }
  }

  async function completeAssessment() {
    if (!currentAssessmentId.value) return;
    loading.value = true;
    try {
      const res = await assessmentApi.complete(currentAssessmentId.value);
      report.value = res.data.data ?? null;
    } finally {
      loading.value = false;
    }
  }

  async function loadReport(assessmentId: string) {
    loading.value = true;
    try {
      const res = await assessmentApi.getReport(assessmentId);
      report.value = res.data.data ?? null;
    } finally {
      loading.value = false;
    }
  }

  async function loadProgress() {
    if (!currentAssessmentId.value) return;
    const res = await assessmentApi.getProgress(currentAssessmentId.value);
    answeredCount.value = res.data.data?.answered ?? 0;
    totalCount.value = res.data.data?.total ?? 120;
    savedAnswers.value = res.data.data?.answers ?? [];
  }

  async function loadProgressWithAnswers() {
    if (!currentAssessmentId.value) return;
    const res = await assessmentApi.getProgress(currentAssessmentId.value);
    answeredCount.value = res.data.data?.answered ?? 0;
    totalCount.value = res.data.data?.total ?? 120;
    savedAnswers.value = res.data.data?.answers ?? [];
  }

  function reset() {
    currentAssessmentId.value = null;
    answeredCount.value = 0;
    savedAnswers.value = [];
    report.value = null;
  }

  return {
    currentAssessmentId,
    answeredCount,
    totalCount,
    report,
    loading,
    savedAnswers,
    existingAssessments,
    progress,
    hasIncompleteAssessment,
    fetchExisting,
    getIncompleteAssessment,
    createAssessment,
    resumeAssessment,
    submitStatement,
    completeAssessment,
    loadReport,
    loadProgress,
    loadProgressWithAnswers,
    reset,
  };
});
