<template>
  <div class="graph-page">
    <!-- Header -->
    <div class="page-header">
      <RouterLink to="/" class="back-link">← 返回</RouterLink>

      <div class="header-title">
        <span class="header-icon">◈</span>
        <span class="header-text">攻击面知识图谱</span>
        <span v-if="taskId" class="header-sub monospace">{{ taskId }}</span>
      </div>

      <div class="header-spacer"></div>

      <!-- Stats row -->
      <div class="header-stats">
        <div v-for="stat in graphStats" :key="stat.label" class="stat-chip">
          <span class="stat-dot" :style="{ background: stat.color }"></span>
          <span class="stat-count">{{ stat.count }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>

      <div v-if="selectedNode" class="header-selected">
        <span class="selected-dot" :class="selectedNode.type"></span>
        <span>已选: {{ selectedNode.label }}</span>
        <button class="deselect-btn" @click="graphStore.selectNode(null)">✕</button>
      </div>
    </div>

    <!-- Main layout: graph | detail panel -->
    <div class="graph-body">
      <!-- Graph area -->
      <div class="graph-main" :class="{ narrowed: !!selectedNode }">
        <div v-if="loading" class="graph-loading">
          <div class="loading-spinner"></div>
          <p>构建图谱中...</p>
        </div>
        <div v-else-if="error" class="graph-error">
          <span>⚠ {{ error }}</span>
        </div>
        <GraphChart
          v-else
          :nodes="nodes"
          :edges="edges"
          :selected-id="selectedNode?.id ?? null"
          @node-click="handleNodeClick"
          @bg-click="graphStore.selectNode(null)"
        />
      </div>

      <!-- Detail panel with slide transition -->
      <Transition name="panel-slide">
        <div v-if="selectedNode" class="detail-sidebar">
          <GraphDetailPanel
            :node="selectedNode"
            @close="graphStore.selectNode(null)"
          />
        </div>
      </Transition>
    </div>

    <!-- Attack path hint bar (bottom) -->
    <div class="path-bar">
      <span class="path-label">攻击路径</span>
      <div class="path-chain">
        <span
          v-for="(step, idx) in attackPath"
          :key="step.id"
          class="path-step"
          :class="step.type"
          @click="handleNodeClick(step.id)"
        >
          {{ step.label }}
          <span v-if="idx < attackPath.length - 1" class="path-arrow">→</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGraphStore } from '@/stores/graphStore'
import GraphChart from '@/components/GraphChart.vue'
import GraphDetailPanel from '@/components/GraphDetailPanel.vue'
import type { GraphNodeType } from '@/types'

const route = useRoute()
const graphStore = useGraphStore()
const { nodes, edges, selectedNode, loading, error } = storeToRefs(graphStore)

const taskId = computed(() => route.params.id as string)

// ── Stats for header ───────────────────────────────────────────────────────────
const TYPE_COLORS: Record<GraphNodeType, string> = {
  target: '#f59e0b',
  service: '#3b82f6',
  vulnerability: '#ef4444',
  exploit_action: '#a855f7',
  evidence: '#22d3ee',
  session: '#10b981'
}

const TYPE_STAT_LABELS: Record<GraphNodeType, string> = {
  target: '目标',
  service: '服务',
  vulnerability: '漏洞',
  exploit_action: '利用',
  evidence: '证据',
  session: '会话'
}

const graphStats = computed(() => {
  const counts: Partial<Record<GraphNodeType, number>> = {}
  nodes.value.forEach(n => {
    counts[n.type] = (counts[n.type] ?? 0) + 1
  })
  return (Object.entries(counts) as [GraphNodeType, number][]).map(([type, count]) => ({
    label: TYPE_STAT_LABELS[type],
    count,
    color: TYPE_COLORS[type]
  }))
})

// ── Attack path (fixed demo path through the graph) ───────────────────────────
const ATTACK_PATH_IDS = [
  'n-target',
  'n-service-http',
  'n-vuln-rce',
  'n-exploit',
  'n-evidence',
  'n-session'
]

const attackPath = computed(() =>
  ATTACK_PATH_IDS
    .map(id => nodes.value.find(n => n.id === id))
    .filter((n): n is NonNullable<typeof n> => n !== undefined)
    .map(n => ({ id: n.id, label: n.label, type: n.type }))
)

// ── Event handlers ────────────────────────────────────────────────────────────
function handleNodeClick(id: string) {
  graphStore.selectNode(id)
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(async () => {
  await graphStore.fetchGraph(taskId.value)
})

onUnmounted(() => {
  graphStore.clearGraph()
})
</script>

<style scoped>
.graph-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 56px);
  overflow: hidden;
}

/* ── Header ─────────────────────────────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 16px;
  height: 52px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  overflow: hidden;
}

.back-link {
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: none;
  padding: 4px 8px;
  border-radius: 5px;
  transition: all 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}

.back-link:hover { color: var(--accent); background: var(--accent-dim); }

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 16px;
  color: var(--accent);
}

.header-text {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
}

.header-sub {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-elevated);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.header-spacer { flex: 1; }

.header-stats {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 11px;
  cursor: default;
}

.stat-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.stat-count {
  font-weight: 700;
  color: var(--text-primary);
  font-family: monospace;
}

.stat-label {
  color: var(--text-muted);
}

.header-selected {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--accent-dim);
  border: 1px solid var(--accent);
  border-radius: 8px;
  font-size: 12px;
  color: var(--accent);
  flex-shrink: 0;
}

.selected-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.selected-dot.target        { background: #f59e0b; }
.selected-dot.service       { background: #3b82f6; }
.selected-dot.vulnerability { background: #ef4444; }
.selected-dot.exploit_action{ background: #a855f7; }
.selected-dot.evidence      { background: var(--accent); }
.selected-dot.session       { background: #10b981; }

.deselect-btn {
  background: none;
  border: none;
  color: var(--accent);
  cursor: pointer;
  font-size: 11px;
  padding: 0 2px;
  line-height: 1;
}

/* ── Body ───────────────────────────────────────────────────────────────────── */
.graph-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

.graph-main {
  flex: 1;
  position: relative;
  min-width: 0;
  transition: flex 0.3s ease;
}

.graph-main.narrowed {
  flex: 1;
}

/* Loading / Error states */
.graph-loading,
.graph-error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-muted);
  background: var(--bg-base);
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Detail sidebar */
.detail-sidebar {
  width: 340px;
  flex-shrink: 0;
  background: var(--bg-surface);
  border-left: 1px solid var(--border);
  overflow: hidden;
}

/* Slide transition */
.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: width 0.3s ease, opacity 0.3s ease;
  overflow: hidden;
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  width: 0;
  opacity: 0;
}

/* ── Attack path bar ────────────────────────────────────────────────────────── */
.path-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  height: 38px;
  background: var(--bg-surface);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
  overflow-x: auto;
}

.path-label {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  white-space: nowrap;
  flex-shrink: 0;
}

.path-chain {
  display: flex;
  align-items: center;
  gap: 0;
}

.path-step {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  color: var(--text-secondary);
}

.path-step:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.path-step.target        { color: #f59e0b; }
.path-step.service       { color: #3b82f6; }
.path-step.vulnerability { color: #ef4444; }
.path-step.exploit_action{ color: #a855f7; }
.path-step.evidence      { color: var(--accent); }
.path-step.session       { color: #10b981; }

.path-arrow {
  color: var(--text-muted);
  margin: 0 4px;
  font-size: 12px;
}
</style>
