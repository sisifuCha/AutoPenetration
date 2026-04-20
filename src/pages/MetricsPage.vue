<template>
  <div class="metrics-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-title">
        <span class="header-icon">◎</span>
        <span class="header-text">模型性能指标对比</span>
        <span class="header-badge">小模型蒸馏 · 低成本推理优化</span>
      </div>
      <span class="mock-tag">MOCK DATA</span>
    </div>

    <div v-if="loading" class="state-screen">
      <div class="state-spinner"></div>
      <p>加载指标数据...</p>
    </div>

    <div v-else class="metrics-body">

      <!-- Mode description row -->
      <div class="mode-desc-row">
        <div v-for="mode in MODE_INFO" :key="mode.key" class="mode-desc-card" :class="mode.key">
          <span class="mode-icon">{{ mode.icon }}</span>
          <div class="mode-desc-content">
            <span class="mode-desc-name">{{ mode.label }}</span>
            <span class="mode-desc-text">{{ mode.desc }}</span>
          </div>
        </div>
      </div>

      <!-- Metric comparison cards -->
      <div class="cards-row">
        <div
          v-for="m in metrics"
          :key="m.modelMode"
          class="metric-card"
          :class="[m.modelMode, { recommended: m.modelMode === 'hybrid' }]"
        >
          <div class="card-header">
            <span class="mode-badge" :class="m.modelMode">{{ MODE_LABELS[m.modelMode] }}</span>
            <span v-if="m.modelMode === 'hybrid'" class="recommended-tag">★ 推荐</span>
            <span class="overall-score" :class="m.modelMode">{{ OVERALL_SCORES[m.modelMode] }}</span>
          </div>

          <div class="metric-rows">
            <div class="metric-row" v-for="metric in getMetricRows(m)" :key="metric.label">
              <span class="metric-label">{{ metric.label }}</span>
              <div class="metric-bar-wrap">
                <div
                  class="metric-bar-fill"
                  :class="[m.modelMode, metric.good ? 'good' : 'cost']"
                  :style="{ width: metric.pct + '%' }"
                ></div>
              </div>
              <span class="metric-value" :class="metric.highlight ? `hl-${m.modelMode}` : ''">
                {{ metric.value }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts row -->
      <div class="charts-row">
        <div class="chart-card">
          <div class="chart-card-title">综合能力雷达图</div>
          <div class="chart-area">
            <MetricsRadarChart :data="metrics" />
          </div>
        </div>
        <div class="chart-card">
          <div class="chart-card-title">各节点响应时间对比（ms）</div>
          <div class="chart-area">
            <MetricsBarChart :data="metrics" />
          </div>
        </div>
      </div>

      <!-- Insight section -->
      <div class="insight-card">
        <div class="insight-header">
          <span class="insight-icon">💡</span>
          <span class="insight-title">分析结论</span>
        </div>
        <div class="insight-body">
          <div v-for="insight in INSIGHTS" :key="insight.mode" class="insight-row">
            <span class="insight-mode-dot" :class="insight.mode"></span>
            <div class="insight-content">
              <span class="insight-mode-label" :class="insight.mode">{{ MODE_LABELS[insight.mode] }}</span>
              <span class="insight-text">{{ insight.text }}</span>
            </div>
          </div>
          <div class="insight-conclusion">
            <span class="conclusion-icon">⬡</span>
            {{ CONCLUSION }}
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { metricsService } from '@/services'
import MetricsRadarChart from '@/components/MetricsRadarChart.vue'
import MetricsBarChart from '@/components/MetricsBarChart.vue'
import type { MetricsData, ModelMode } from '@/types'

const metrics = ref<MetricsData[]>([])
const loading = ref(false)

const MODE_LABELS: Record<ModelMode, string> = {
  full_llm:  'Full LLM',
  distilled: 'Distilled',
  hybrid:    'Hybrid'
}

const MODE_INFO: Array<{ key: ModelMode; label: string; icon: string; desc: string }> = [
  { key: 'full_llm',  label: 'Full LLM',  icon: '◈', desc: '全程使用大语言模型推理，每个节点决策均调用完整 API' },
  { key: 'distilled', label: 'Distilled', icon: '◎', desc: '使用针对渗透测试场景蒸馏的小型专用模型，高速低成本' },
  { key: 'hybrid',    label: 'Hybrid',    icon: '⬡', desc: '关键决策节点（choose_attack）使用大模型，其余使用蒸馏模型' }
]

const OVERALL_SCORES: Record<ModelMode, string> = {
  full_llm:  '55',
  distilled: '72',
  hybrid:    '88'
}

const INSIGHTS: Array<{ mode: ModelMode; text: string }> = [
  { mode: 'full_llm',  text: '推理质量最高，但平均响应时间高达 8.24s，总耗时超过 5 分钟，且出现 2 次拒答，适合对准确性要求极高的场景。' },
  { mode: 'distilled', text: '响应速度提升 193%，成本降低 80%，但验证成功率略低（79%），在攻击路径选择阶段偶有误判，适合批量快速扫描。' },
  { mode: 'hybrid',    text: '综合评分最高（88/100），验证成功率达 91%，Token 消耗减少 35%，零拒答，是精度与效率的最优平衡点。' }
]

const CONCLUSION = 'Hybrid 模式通过在 choose_attack 节点保留大模型推理，确保攻击路径决策精准，同时在探测、执行、验证节点使用蒸馏模型，将整体推理成本压缩至 $0.157，比 Full LLM 节省 59.3%，同时验证成功率反超 9 个百分点。'

// ── Max values for progress bars ──────────────────────────────────────────────
const MAX_TOKENS    = 55000
const MAX_AVG_MS    = 9000
const MAX_DURATION  = 330000
const MAX_TOOL_CALLS = 25
const MAX_REFUSALS  = 3
const MAX_COST      = 0.42

function getMetricRows(m: MetricsData) {
  return [
    {
      label: 'Token 消耗',
      value: `${(m.totalTokens / 1000).toFixed(1)}k`,
      pct: Math.round(m.totalTokens / MAX_TOKENS * 100),
      good: false,
      highlight: false
    },
    {
      label: '平均响应',
      value: `${(m.avgNodeResponseMs / 1000).toFixed(2)}s`,
      pct: Math.round(m.avgNodeResponseMs / MAX_AVG_MS * 100),
      good: false,
      highlight: m.modelMode === 'distilled'
    },
    {
      label: '总耗时',
      value: `${Math.round(m.totalDurationMs / 1000)}s`,
      pct: Math.round(m.totalDurationMs / MAX_DURATION * 100),
      good: false,
      highlight: false
    },
    {
      label: '工具调用',
      value: `${m.toolCallCount} 次`,
      pct: Math.round(m.toolCallCount / MAX_TOOL_CALLS * 100),
      good: false,
      highlight: false
    },
    {
      label: '拒答次数',
      value: m.refusalCount === 0 ? '无' : `${m.refusalCount} 次`,
      pct: Math.round(m.refusalCount / MAX_REFUSALS * 100),
      good: false,
      highlight: m.refusalCount === 0
    },
    {
      label: '验证成功率',
      value: `${Math.round(m.verifySuccessRate * 100)}%`,
      pct: Math.round(m.verifySuccessRate * 100),
      good: true,
      highlight: m.modelMode === 'hybrid'
    },
    {
      label: '预估成本',
      value: `$${m.estimatedCostUsd.toFixed(3)}`,
      pct: Math.round(m.estimatedCostUsd / MAX_COST * 100),
      good: false,
      highlight: m.modelMode === 'distilled'
    }
  ]
}

onMounted(async () => {
  loading.value = true
  try {
    metrics.value = await metricsService.getAll()
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.metrics-page {
  min-height: calc(100vh - 56px);
  display: flex;
  flex-direction: column;
  background: var(--bg-base);
}

/* ── Header ─────────────────────────────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 52px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-icon { font-size: 16px; color: var(--accent); }

.header-text {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.header-badge {
  font-size: 11px;
  color: var(--accent);
  background: var(--accent-dim);
  padding: 2px 10px;
  border-radius: 10px;
  border: 1px solid rgba(34,211,238,0.25);
}

.mock-tag {
  font-size: 10px;
  color: var(--text-muted);
  background: var(--bg-elevated);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--border);
  letter-spacing: 1px;
}

/* ── Body ───────────────────────────────────────────────────────────────────── */
.metrics-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

/* ── Mode description row ───────────────────────────────────────────────────── */
.mode-desc-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.mode-desc-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  transition: border-color 0.2s;
}

.mode-desc-card.full_llm:hover  { border-color: rgba(167,139,250,0.4); }
.mode-desc-card.distilled:hover { border-color: rgba(52,211,153,0.4); }
.mode-desc-card.hybrid:hover    { border-color: var(--accent); }

.mode-icon { font-size: 20px; }

.mode-desc-card.full_llm  .mode-icon { color: #a78bfa; }
.mode-desc-card.distilled .mode-icon { color: #34d399; }
.mode-desc-card.hybrid    .mode-icon { color: var(--accent); }

.mode-desc-content { display: flex; flex-direction: column; gap: 4px; }

.mode-desc-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}

.mode-desc-text {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* ── Mode cards ─────────────────────────────────────────────────────────────── */
.cards-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.metric-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px 20px;
  transition: all 0.2s;
}

.metric-card.recommended {
  border-color: var(--accent);
  background: rgba(34,211,238,0.03);
  box-shadow: 0 0 20px rgba(34,211,238,0.06);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.mode-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 5px;
}

.mode-badge.full_llm  { background: rgba(167,139,250,0.15); color: #a78bfa; }
.mode-badge.distilled { background: rgba(52,211,153,0.15);  color: #34d399; }
.mode-badge.hybrid    { background: var(--accent-dim);       color: var(--accent); }

.recommended-tag {
  font-size: 10px;
  color: var(--accent);
  font-weight: 600;
}

.overall-score {
  margin-left: auto;
  font-size: 28px;
  font-weight: 800;
  font-family: monospace;
  line-height: 1;
}

.overall-score.full_llm  { color: #a78bfa; }
.overall-score.distilled { color: #34d399; }
.overall-score.hybrid    { color: var(--accent); }

/* Metric rows */
.metric-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.metric-label {
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
  width: 72px;
}

.metric-bar-wrap {
  flex: 1;
  height: 4px;
  background: var(--bg-elevated);
  border-radius: 2px;
  overflow: hidden;
}

.metric-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.8s ease;
}

.metric-bar-fill.full_llm  { background: rgba(167,139,250,0.5); }
.metric-bar-fill.distilled { background: rgba(52,211,153,0.5); }
.metric-bar-fill.hybrid    { background: rgba(34,211,238,0.5); }
.metric-bar-fill.good { opacity: 1 !important; }

.metric-value {
  font-size: 11px;
  font-family: monospace;
  color: var(--text-secondary);
  flex-shrink: 0;
  width: 52px;
  text-align: right;
}

.metric-value.hl-full_llm  { color: #a78bfa; font-weight: 600; }
.metric-value.hl-distilled { color: #34d399; font-weight: 600; }
.metric-value.hl-hybrid    { color: var(--accent); font-weight: 600; }

/* ── Charts row ─────────────────────────────────────────────────────────────── */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 16px;
}

.chart-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
}

.chart-card-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.chart-area {
  flex: 1;
  height: 280px;
}

/* ── Insight section ────────────────────────────────────────────────────────── */
.insight-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px 24px;
}

.insight-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.insight-icon { font-size: 18px; }

.insight-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
}

.insight-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.insight-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.insight-mode-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 4px;
}

.insight-mode-dot.full_llm  { background: #a78bfa; }
.insight-mode-dot.distilled { background: #34d399; }
.insight-mode-dot.hybrid    { background: var(--accent); }

.insight-content {
  display: flex;
  gap: 8px;
  align-items: baseline;
  flex-wrap: wrap;
}

.insight-mode-label {
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.insight-mode-label.full_llm  { color: #a78bfa; }
.insight-mode-label.distilled { color: #34d399; }
.insight-mode-label.hybrid    { color: var(--accent); }

.insight-text {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.insight-conclusion {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.7;
  padding: 12px 16px;
  background: var(--accent-dim);
  border: 1px solid rgba(34,211,238,0.2);
  border-radius: 8px;
  margin-top: 4px;
}

.conclusion-icon {
  color: var(--accent);
  margin-right: 8px;
  font-size: 14px;
}

/* ── State screen ───────────────────────────────────────────────────────────── */
.state-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-muted);
}

.state-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
