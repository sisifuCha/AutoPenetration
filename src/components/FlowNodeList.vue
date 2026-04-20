<template>
  <div class="flow-panel">
    <div class="panel-header">
      <span class="panel-title">流程节点</span>
      <span class="panel-count">{{ completedCount }}/{{ nodes.length }}</span>
    </div>

    <div class="node-list">
      <div
        v-for="(node, idx) in nodes"
        :key="node.name"
        class="node-row"
      >
        <!-- Left: dot + connector line -->
        <div class="node-indicator">
          <div class="node-dot" :class="node.status">
            <span class="dot-inner">
              <template v-if="node.status === 'completed'">✓</template>
              <template v-else-if="node.status === 'failed'">✕</template>
              <template v-else-if="node.status === 'running'">
                <span class="dot-spin"></span>
              </template>
            </span>
          </div>
          <div v-if="idx < nodes.length - 1" class="node-line" :class="{ lit: idx < completedCount }"></div>
        </div>

        <!-- Right: content card -->
        <div class="node-card" :class="node.status">
          <div class="node-card-top">
            <div class="node-name-row">
              <span class="node-label">{{ NODE_LABELS[node.name] }}</span>
              <span class="node-badge" :class="node.status">{{ STATUS_TEXT[node.status] }}</span>
            </div>
            <span class="node-slug">{{ node.name }}</span>
          </div>
          <div class="node-meta">
            <span v-if="node.durationMs" class="node-duration">
              {{ (node.durationMs / 1000).toFixed(1) }}s
            </span>
            <span v-else-if="node.status === 'running'" class="node-duration running-time">
              进行中...
            </span>
          </div>
          <p class="node-summary">{{ node.summary }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { FlowNodeStatus, NodeName, NodeStatus } from '@/types'

const props = defineProps<{
  nodes: FlowNodeStatus[]
}>()

const NODE_LABELS: Record<NodeName, string> = {
  probe: '目标探测',
  fingerprint: '指纹识别',
  choose_attack: '攻击选择',
  execute: '攻击执行',
  verify: '结果验证',
  report: '报告生成'
}

const STATUS_TEXT: Record<NodeStatus, string> = {
  idle: '等待中',
  running: '运行中',
  completed: '已完成',
  failed: '失败'
}

const completedCount = computed(() =>
  props.nodes.filter(n => n.status === 'completed' || n.status === 'failed').length
)
</script>

<style scoped>
.flow-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.panel-count {
  font-size: 12px;
  color: var(--text-muted);
  font-family: monospace;
}

.node-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* ── Node row ──────────────────────────────────────────────────────────────── */
.node-row {
  display: flex;
  gap: 12px;
  min-height: 0;
}

/* ── Indicator column ─────────────────────────────────────────────────────── */
.node-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  width: 20px;
}

.node-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 2px solid;
  font-size: 10px;
  font-weight: 700;
  transition: all 0.3s;
}

.node-dot.idle {
  border-color: var(--text-muted);
  color: var(--text-muted);
  background: transparent;
}

.node-dot.running {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-dim);
  box-shadow: 0 0 10px rgba(34, 211, 238, 0.4);
  animation: dotPulse 1.4s ease-in-out infinite;
}

.node-dot.completed {
  border-color: var(--success);
  color: var(--success);
  background: rgba(63, 185, 80, 0.12);
}

.node-dot.failed {
  border-color: var(--error);
  color: var(--error);
  background: rgba(248, 81, 73, 0.12);
}

@keyframes dotPulse {
  0%, 100% { box-shadow: 0 0 6px rgba(34, 211, 238, 0.3); }
  50% { box-shadow: 0 0 16px rgba(34, 211, 238, 0.7); }
}

.dot-spin {
  display: inline-block;
  width: 8px;
  height: 8px;
  border: 1.5px solid var(--accent);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.node-line {
  flex: 1;
  width: 2px;
  background: var(--border);
  margin: 3px 0;
  min-height: 16px;
  transition: background 0.4s;
}

.node-line.lit {
  background: var(--success);
}

/* ── Card column ───────────────────────────────────────────────────────────── */
.node-card {
  flex: 1;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 8px;
  transition: all 0.3s;
}

.node-card.running {
  border-color: var(--accent);
  background: rgba(34, 211, 238, 0.04);
}

.node-card.completed {
  border-color: rgba(63, 185, 80, 0.3);
}

.node-card.failed {
  border-color: rgba(248, 81, 73, 0.3);
}

.node-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 4px;
}

.node-name-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.node-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.node-slug {
  font-size: 10px;
  font-family: monospace;
  color: var(--text-muted);
}

.node-badge {
  font-size: 10px;
  padding: 2px 7px;
  border-radius: 10px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

.node-badge.idle {
  background: rgba(72, 79, 88, 0.3);
  color: var(--text-muted);
}

.node-badge.running {
  background: var(--accent-dim);
  color: var(--accent);
}

.node-badge.completed {
  background: rgba(63, 185, 80, 0.15);
  color: var(--success);
}

.node-badge.failed {
  background: rgba(248, 81, 73, 0.15);
  color: var(--error);
}

.node-meta {
  margin-bottom: 4px;
}

.node-duration {
  font-size: 11px;
  font-family: monospace;
  color: var(--text-muted);
}

.node-duration.running-time {
  color: var(--accent);
}

.node-summary {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0;
}
</style>
