<template>
  <div class="report-view">
    <h2 class="page-title">分析报告</h2>
    <p class="page-subtitle">基于你的评测结果，这里展示了技能四象限分布和职业方向推荐。</p>

    <!-- Empty State -->
    <div v-if="!report" class="empty-state">
      <p>暂无报告数据，请先完成一次评测。</p>
      <router-link to="/assessment" class="btn-primary">去评测</router-link>
    </div>

    <!-- Report Content -->
    <template v-else>
      <!-- Quadrant Summary -->
      <section class="report-section">
        <h3 class="section-title">四象限概览</h3>
        <div class="summary-grid">
          <div class="summary-item core">
            <span class="count">{{ report.quadrantSummary.core }}</span>
            <span class="label">核心竞争力</span>
            <span class="desc">擅长 + 喜欢</span>
          </div>
          <div class="summary-item earn">
            <span class="count">{{ report.quadrantSummary.earn }}</span>
            <span class="label">谋生技能</span>
            <span class="desc">擅长 + 不感冒</span>
          </div>
          <div class="summary-item grow">
            <span class="count">{{ report.quadrantSummary.grow }}</span>
            <span class="label">潜力发展</span>
            <span class="desc">喜欢 + 不熟练</span>
          </div>
          <div class="summary-item avoid">
            <span class="count">{{ report.quadrantSummary.avoid }}</span>
            <span class="label">规避区</span>
            <span class="desc">不擅长 + 不喜欢</span>
          </div>
        </div>
      </section>

      <!-- Quadrant Scatter Plot -->
      <section class="report-section">
        <h3 class="section-title">技能分布图</h3>
        <p class="section-desc">鼠标悬停可查看技能名称。横轴 = 熟练度，纵轴 = 喜欢度。</p>
        <div class="chart-container">
          <canvas ref="scatterCanvas"></canvas>
        </div>
      </section>

      <!-- Skill Ranking -->
      <section class="report-section">
        <h3 class="section-title">技能评分排行</h3>
        <div class="skill-list">
          <div
            v-for="skill in rankedSkills"
            :key="skill.skillId"
            class="skill-row"
          >
            <div class="skill-info">
              <span class="skill-name">{{ skill.skillName }}</span>
              <span class="skill-category">{{ skill.categoryName }}</span>
            </div>
            <div class="skill-bars">
              <div class="bar-group">
                <span class="bar-label">熟练</span>
                <div class="bar-track">
                  <div class="bar-fill" :style="{ width: skill.proficiency * 10 + '%' }"></div>
                </div>
                <span class="bar-value">{{ skill.proficiency }}</span>
              </div>
              <div class="bar-group">
                <span class="bar-label">喜欢</span>
                <div class="bar-track">
                  <div class="bar-fill enjoyment" :style="{ width: skill.enjoyment * 10 + '%' }"></div>
                </div>
                <span class="bar-value">{{ skill.enjoyment }}</span>
              </div>
            </div>
            <span class="skill-quadrant" :class="skill.quadrant">
              {{ quadrantLabel(skill.quadrant) }}
            </span>
          </div>
        </div>
      </section>

      <!-- Career Recommendations -->
      <section class="report-section" v-if="report.recommendations.length > 0">
        <h3 class="section-title">职业方向推荐</h3>
        <p class="section-desc">基于你的技能画像，以下职业方向匹配度较高</p>
        <div class="career-grid">
          <div
            v-for="rec in report.recommendations"
            :key="rec.careerId"
            class="career-card"
          >
            <div class="career-header">
              <h4 class="career-name">{{ rec.careerName }}</h4>
              <span class="career-match">{{ rec.matchScore }}% 匹配</span>
            </div>
            <p class="career-category">{{ rec.category }}</p>
            <p class="career-desc" v-if="rec.description">{{ rec.description }}</p>
            <div class="career-skills" v-if="rec.matchedCoreSkills.length">
              <span class="skill-tag core-tag" v-for="s in rec.matchedCoreSkills" :key="s">
                {{ s }}
              </span>
            </div>
            <div class="career-skills" v-if="rec.matchedPotentialSkills.length">
              <span class="skill-tag grow-tag" v-for="s in rec.matchedPotentialSkills" :key="s">
                {{ s }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import Chart from 'chart.js/auto';
import type { Chart as ChartInstance } from 'chart.js';
import { useAssessmentStore } from '@/stores/assessment';
import { Quadrant } from '@growthpath/shared';

const assessmentStore = useAssessmentStore();
const report = computed(() => assessmentStore.report);

// Chart refs
const scatterCanvas = ref<HTMLCanvasElement | null>(null);
let scatterChart: ChartInstance | null = null;

// Computed: ranked skills by combined score
const rankedSkills = computed(() => {
  if (!report.value) return [];
  return [...report.value.ratings].sort((a, b) => {
    const aScore = a.proficiency + a.enjoyment;
    const bScore = b.proficiency + b.enjoyment;
    return bScore - aScore;
  });
});

function quadrantLabel(q: Quadrant): string {
  const map: Record<string, string> = {
    core: '核心',
    earn: '谋生',
    grow: '潜力',
    avoid: '规避',
  };
  return map[q] ?? q;
}

// Render scatter chart
function renderScatter() {
  if (!scatterCanvas.value || !report.value) return;

  if (scatterChart) {
    scatterChart.destroy();
  }

  const ratings = report.value.ratings;

  const quadrantData: Record<string, { x: number; y: number; name: string }[]> = {
    core: [],
    earn: [],
    grow: [],
    avoid: [],
  };

  for (const r of ratings) {
    quadrantData[r.quadrant]?.push({ x: r.proficiency, y: r.enjoyment, name: r.skillName });
  }

  const quadrantColors: Record<string, string> = {
    core: '#5B7B4A',
    earn: '#6B8FA3',
    grow: '#C8843D',
    avoid: '#B85C5C',
  };

  scatterChart = new Chart(scatterCanvas.value, {
    type: 'scatter',
    data: {
      datasets: Object.entries(quadrantData)
        .filter(([_, pts]) => pts.length > 0)
        .map(([q, pts]) => ({
          label: quadrantLabel(q as Quadrant),
          data: pts,
          backgroundColor: quadrantColors[q] + '99',
          borderColor: quadrantColors[q],
          borderWidth: 1,
          pointRadius: 6,
          pointHoverRadius: 9,
        })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx: any) => {
              const point = ctx.raw as { name: string; x: number; y: number };
              return `${point.name} (熟练:${point.x}, 喜欢:${point.y})`;
            },
          },
        },
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20,
          },
        },
      },
      scales: {
        x: {
          title: { display: true, text: '熟练度 →' },
          min: 0,
          max: 10,
          ticks: { stepSize: 1 },
          grid: {
            color: (ctx: any) => ctx.tick.value === 5 ? '#ccc' : '#eee',
            lineWidth: (ctx: any) => ctx.tick.value === 5 ? 2 : 1,
          },
        },
        y: {
          title: { display: true, text: '喜欢度 →' },
          min: 0,
          max: 10,
          ticks: { stepSize: 1 },
          grid: {
            color: (ctx: any) => ctx.tick.value === 5 ? '#ccc' : '#eee',
            lineWidth: (ctx: any) => ctx.tick.value === 5 ? 2 : 1,
          },
        },
      },
    },
  });
}

// Load report on mount if not loaded
onMounted(async () => {
  if (assessmentStore.currentAssessmentId && !report.value) {
    await assessmentStore.loadReport(assessmentStore.currentAssessmentId);
  }
  if (report.value) {
    renderScatter();
  }
});

// Watch for report changes
watch(report, (val) => {
  if (val) {
    // Wait for DOM update
    setTimeout(renderScatter, 50);
  }
});

onUnmounted(() => {
  if (scatterChart) {
    scatterChart.destroy();
    scatterChart = null;
  }
});
</script>

<style scoped lang="scss">
.report-view {
  max-width: 860px;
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
}

.section-title {
  font-family: var(--font-display);
  font-size: 18px;
  margin-bottom: 8px;
  color: var(--color-text);
}

.section-desc {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: 16px;
}

.report-section {
  margin-bottom: 48px;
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
    margin-bottom: 16px;
  }
}

.btn-primary {
  display: inline-block;
  padding: 12px 24px;
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-size: 14px;
  text-decoration: none;
}

/* Quadrant Summary */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.summary-item {
  text-align: center;
  padding: 24px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface);

  .count {
    display: block;
    font-family: var(--font-display);
    font-size: 32px;
    line-height: 1.2;
  }

  .label {
    font-size: 14px;
    font-weight: 500;
    margin-top: 4px;
  }

  .desc {
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-top: 2px;
  }

  &.core { border-color: var(--color-core); .count { color: var(--color-core); } .label { color: var(--color-core); } }
  &.earn { border-color: var(--color-earn); .count { color: var(--color-earn); } .label { color: var(--color-earn); } }
  &.grow { border-color: var(--color-grow); .count { color: var(--color-grow); } .label { color: var(--color-grow); } }
  &.avoid { border-color: var(--color-avoid); .count { color: var(--color-avoid); } .label { color: var(--color-avoid); } }
}

/* Chart */
.chart-container {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  height: 420px;
  position: relative;
}

/* Skill List */
.skill-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skill-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.skill-info {
  width: 150px;
  flex-shrink: 0;

  .skill-name {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text);
  }

  .skill-category {
    font-size: 11px;
    color: var(--color-text-secondary);
  }
}

.skill-bars {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bar-group {
  display: flex;
  align-items: center;
  gap: 8px;

  .bar-label {
    font-size: 11px;
    color: var(--color-text-secondary);
    width: 28px;
    text-align: right;
  }

  .bar-track {
    flex: 1;
    height: 8px;
    background: var(--color-bg);
    border-radius: 4px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    background: var(--color-primary);
    border-radius: 4px;
    transition: width 0.6s ease;

    &.enjoyment {
      background: var(--color-grow);
    }
  }

  .bar-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text);
    width: 20px;
    text-align: center;
  }
}

.skill-quadrant {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 12px;

  &.core { background: #E8EFE3; color: var(--color-core); }
  &.earn { background: #E3ECF0; color: var(--color-earn); }
  &.grow { background: #F5EADC; color: var(--color-grow); }
  &.avoid { background: #F5E3E3; color: var(--color-avoid); }
}

/* Career Recommendations */
.career-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.career-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.career-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}

.career-name {
  font-family: var(--font-display);
  font-size: 17px;
  margin: 0;
  color: var(--color-text);
}

.career-match {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-primary);
  white-space: nowrap;
}

.career-category {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-bottom: 8px;
}

.career-desc {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.5;
  margin-bottom: 12px;
}

.career-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.skill-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;

  &.core-tag {
    background: #E8EFE3;
    color: var(--color-core);
  }

  &.grow-tag {
    background: #F5EADC;
    color: var(--color-grow);
  }
}

/* Responsive */
@media (max-width: 640px) {
  .summary-grid { grid-template-columns: 1fr 1fr; }
  .career-grid { grid-template-columns: 1fr; }
  .skill-row { flex-wrap: wrap; }
  .skill-info { width: 100%; }
}
</style>
