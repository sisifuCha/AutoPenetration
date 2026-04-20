<template>
  <div class="task-page">
    <!-- Page header bar -->
    <div class="page-header">
      <RouterLink to="/" class="back-link">← 返回</RouterLink>

      <div class="header-info" v-if="task">
        <span class="task-target monospace">{{ task.target }}</span>
        <span class="header-sep">·</span>
        <span class="header-badge scenario">{{ SCENARIO_LABELS[task.scenario] }}</span>
        <span class="header-sep">·</span>
        <span class="header-badge model" :class="task.modelMode">{{ MODEL_LABELS[task.modelMode] }}</span>
      </div>

      <div class="header-spacer"></div>

      <!-- Control buttons -->
      <div class="controls">
        <RouterLink
          v-if="task"
          :to="`/graph/${task.id}`"
          class="ctrl-btn graph-link"
        >
          ◈ 查看图谱
        </RouterLink>

        <RouterLink
          v-if="task"
          :to="`/report/${task.id}`"
          class="ctrl-btn report-link"
        >
          ≡ 查看报告
        </RouterLink>

        <button
          class="ctrl-btn primary"
          :disabled="simRunning || simDone"
          @click="taskStore.startSimulation()"
        >
          <span v-if="simRunning" class="btn-spin"></span>
          <span v-else>▶</span>
          {{ simRunning ? '运行中' : '开始模拟' }}
        </button>

        <button
          class="ctrl-btn"
          :disabled="simDone"
          @click="taskStore.nextStep()"
        >
          ⏭ 下一步
        </button>

        <button class="ctrl-btn" @click="taskStore.resetSimulation()">
          ↺ 重置
        </button>
      </div>
    </div>

    <!-- Status bar: step progress labels -->
    <div class="step-bar">
      <div
        v-for="(node, idx) in simNodes"
        :key="node.name"
        class="step-pill"
        :class="node.status"
        :title="NODE_LABELS[node.name]"
      >
        <span class="step-num">{{ idx + 1 }}</span>
        <span class="step-name">{{ NODE_LABELS[node.name] }}</span>
      </div>
    </div>

    <!-- Main 3-column body -->
    <div v-if="task" class="task-body">
      <FlowNodeList :nodes="simNodes" />
      <TaskDetailPanel
        :task="task"
        :active-node="activeNode"
        :progress-percent="progressPercent"
      />
      <LogPanel :logs="simLogs" />
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="state-screen">
      <div class="state-spinner"></div>
      <p>加载任务数据...</p>
    </div>

    <!-- Not found state -->
    <div v-else class="state-screen">
      <span class="state-icon">⚠</span>
      <p>任务不存在或加载失败</p>
      <RouterLink to="/" class="state-link">← 返回首页</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useTaskStore } from '@/stores/taskStore'
import FlowNodeList from '@/components/FlowNodeList.vue'
import TaskDetailPanel from '@/components/TaskDetailPanel.vue'
import LogPanel from '@/components/LogPanel.vue'
import type { ScenarioTemplate, ModelMode, NodeName } from '@/types'

const route = useRoute()
const taskStore = useTaskStore()

const {
  currentTask: task,
  loading,
  simNodes,
  simLogs,
  simRunning,
  simDone,
  activeNode,
  progressPercent
} = storeToRefs(taskStore)

const NODE_LABELS: Record<NodeName, string> = {
  probe: '目标探测',
  fingerprint: '指纹识别',
  choose_attack: '攻击选择',
  execute: '攻击执行',
  verify: '结果验证',
  report: '报告生成'
}

const SCENARIO_LABELS: Record<ScenarioTemplate, string> = {
  thinkphp: 'ThinkPHP 5.0.23',
  flask_ssti: 'Flask SSTI',
  struts2: 'Struts2'
}

const MODEL_LABELS: Record<ModelMode, string> = {
  full_llm: 'Full LLM',
  distilled: 'Distilled',
  hybrid: 'Hybrid'
}

const taskId = computed(() => route.params.id as string)

onMounted(async () => {
  await taskStore.fetchTask(taskId.value)
})

onUnmounted(() => {
  taskStore.resetSimulation()
})
</script>

<style scoped>
.task-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 56px);
  overflow: hidden;
}

/* ── Header bar ────────────────────────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  height: 52px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.back-link {
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: none;
  padding: 4px 8px;
  border-radius: 5px;
  transition: all 0.2s;
  white-space: nowrap;
}

.back-link:hover {
  color: var(--accent);
  background: var(--accent-dim);
}

.header-info {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
}

.task-target {
  font-size: 13px;
  color: var(--text-primary);
  font-family: monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 260px;
}

.header-sep {
  color: var(--text-muted);
  font-size: 12px;
}

.header-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  white-space: nowrap;
}

.header-badge.scenario {
  background: rgba(72, 79, 88, 0.4);
  color: var(--text-secondary);
}

.header-badge.model.full_llm { color: #a78bfa; background: rgba(167,139,250,0.12); }
.header-badge.model.distilled { color: #34d399; background: rgba(52,211,153,0.12); }
.header-badge.model.hybrid { color: var(--accent); background: var(--accent-dim); }

.header-spacer {
  flex: 1;
}

/* Control buttons */
.controls {
  display: flex;
  gap: 6px;
}

.ctrl-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  white-space: nowrap;
}

.graph-link {
  border-color: rgba(34, 211, 238, 0.3);
  color: var(--accent);
}

.report-link {
  border-color: rgba(210, 153, 34, 0.3);
  color: #d29922;
}

.ctrl-btn:hover:not(:disabled) {
  border-color: var(--text-secondary);
  color: var(--text-primary);
}

.ctrl-btn.primary {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-dim);
}

.ctrl-btn.primary:hover:not(:disabled) {
  background: rgba(34, 211, 238, 0.15);
}

.ctrl-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-spin {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 1.5px solid var(--accent);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Step bar ───────────────────────────────────────────────────────────────── */
.step-bar {
  display: flex;
  align-items: stretch;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  overflow-x: auto;
}

.step-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-right: 1px solid var(--border);
  font-size: 11px;
  cursor: default;
  transition: background 0.3s;
  white-space: nowrap;
}

.step-pill:last-child {
  border-right: none;
}

.step-pill.idle {
  color: var(--text-muted);
}

.step-pill.running {
  background: var(--accent-dim);
  color: var(--accent);
}

.step-pill.completed {
  background: rgba(63, 185, 80, 0.08);
  color: var(--success);
}

.step-pill.failed {
  background: rgba(248, 81, 73, 0.08);
  color: var(--error);
}

.step-num {
  font-family: monospace;
  font-weight: 700;
  font-size: 10px;
  width: 14px;
  text-align: center;
}

.step-name {
  font-size: 11px;
}

/* ── 3-column body ──────────────────────────────────────────────────────────── */
.task-body {
  flex: 1;
  display: grid;
  grid-template-columns: 256px 1fr 320px;
  background: var(--border);
  gap: 1px;
  overflow: hidden;
  min-height: 0;
}

.task-body > * {
  background: var(--bg-base);
  overflow-y: auto;
  min-height: 0;
}

/* ── State screens ──────────────────────────────────────────────────────────── */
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

.state-icon {
  font-size: 36px;
  color: var(--warning);
}

.state-screen p {
  font-size: 14px;
}

.state-link {
  font-size: 13px;
  color: var(--accent);
  text-decoration: none;
}

.state-link:hover {
  text-decoration: underline;
}
</style>
