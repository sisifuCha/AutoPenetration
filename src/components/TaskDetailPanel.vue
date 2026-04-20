<template>
  <div class="detail-panel">
    <div class="panel-header">
      <span class="panel-title">任务详情</span>
      <span class="progress-label">{{ progressPercent }}%</span>
    </div>

    <!-- Progress bar -->
    <div class="progress-bar-wrap">
      <div class="progress-bar-fill" :style="{ width: progressPercent + '%' }" :class="{ done: progressPercent === 100 }"></div>
    </div>

    <!-- Task metadata -->
    <div class="meta-grid">
      <div class="meta-item">
        <span class="meta-key">目标</span>
        <span class="meta-val monospace">{{ task.target }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-key">场景</span>
        <span class="meta-val">{{ SCENARIO_LABELS[task.scenario] }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-key">运行模式</span>
        <span class="meta-val">{{ RUN_MODE_LABELS[task.runMode] }}</span>
      </div>
      <div class="meta-item">
        <span class="meta-key">模型模式</span>
        <span class="meta-val model-mode" :class="task.modelMode">
          {{ MODEL_MODE_LABELS[task.modelMode] }}
        </span>
      </div>
      <div class="meta-item">
        <span class="meta-key">任务 ID</span>
        <span class="meta-val monospace text-muted">{{ task.id }}</span>
      </div>
    </div>

    <div class="divider"></div>

    <!-- Current node detail -->
    <div class="node-detail">
      <div v-if="!activeNode" class="node-detail-empty">
        <span class="empty-icon">◯</span>
        <p>点击"开始模拟"启动 LangGraph 流程推进</p>
      </div>

      <template v-else>
        <div class="node-detail-header">
          <span class="stage-label">当前阶段</span>
          <div class="stage-name-row">
            <span class="stage-name">{{ NODE_LABELS[activeNode.name] }}</span>
            <span class="stage-slug monospace">{{ activeNode.name }}</span>
            <span class="stage-badge" :class="activeNode.status">{{ STATUS_TEXT[activeNode.status] }}</span>
          </div>
        </div>

        <!-- Input block -->
        <div class="io-block">
          <div class="io-label">
            <span class="io-arrow in">▶</span> 节点输入
          </div>
          <pre v-if="activeNode.input" class="io-code">{{ fmtJson(activeNode.input) }}</pre>
          <div v-else class="io-empty">—</div>
        </div>

        <!-- Output block -->
        <div class="io-block">
          <div class="io-label">
            <span class="io-arrow out">◀</span> 节点输出
          </div>
          <pre v-if="activeNode.status === 'completed' && activeNode.output" class="io-code">{{ fmtJson(activeNode.output) }}</pre>
          <div v-else-if="activeNode.status === 'running'" class="io-running">
            <span class="run-dot"></span>
            <span class="run-dot"></span>
            <span class="run-dot"></span>
            <span style="margin-left:8px; color: var(--text-muted); font-size: 12px;">执行中...</span>
          </div>
          <div v-else class="io-empty">—</div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TaskDetail, FlowNodeStatus, NodeName, NodeStatus, ScenarioTemplate, RunMode, ModelMode } from '@/types'

defineProps<{
  task: TaskDetail
  activeNode: FlowNodeStatus | null
  progressPercent: number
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

const SCENARIO_LABELS: Record<ScenarioTemplate, string> = {
  thinkphp: 'ThinkPHP 5.0.23',
  flask_ssti: 'Flask SSTI (Jinja2)',
  struts2: 'Apache Struts2'
}

const RUN_MODE_LABELS: Record<RunMode, string> = {
  fast: '⚡ 快速验证',
  deep: '🔬 深度测试'
}

const MODEL_MODE_LABELS: Record<ModelMode, string> = {
  full_llm: 'Full LLM',
  distilled: 'Distilled',
  hybrid: 'Hybrid'
}

function fmtJson(val: Record<string, unknown>): string {
  return JSON.stringify(val, null, 2)
}
</script>

<style scoped>
.detail-panel {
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

.progress-label {
  font-size: 12px;
  font-family: monospace;
  color: var(--accent);
}

/* Progress bar */
.progress-bar-wrap {
  height: 3px;
  background: var(--border);
  flex-shrink: 0;
}

.progress-bar-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.6s ease;
}

.progress-bar-fill.done {
  background: var(--success);
}

/* Meta grid */
.meta-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 16px 20px 0;
  flex-shrink: 0;
}

.meta-item {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 7px 0;
  border-bottom: 1px solid var(--border);
}

.meta-item:last-child {
  border-bottom: none;
}

.meta-key {
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 72px;
  flex-shrink: 0;
}

.meta-val {
  font-size: 13px;
  color: var(--text-primary);
  word-break: break-all;
}

.meta-val.monospace {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
}

.meta-val.model-mode {
  font-weight: 700;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.meta-val.full_llm { color: #a78bfa; background: rgba(167, 139, 250, 0.1); }
.meta-val.distilled { color: #34d399; background: rgba(52, 211, 153, 0.1); }
.meta-val.hybrid { color: var(--accent); background: var(--accent-dim); }

.divider {
  height: 1px;
  background: var(--border);
  margin: 16px 20px 0;
  flex-shrink: 0;
}

/* Current node detail */
.node-detail {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px 24px;
}

.node-detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 160px;
  color: var(--text-muted);
}

.empty-icon {
  font-size: 32px;
  opacity: 0.4;
}

.node-detail-empty p {
  font-size: 13px;
  text-align: center;
}

.node-detail-header {
  margin-bottom: 20px;
}

.stage-label {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.stage-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.stage-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.stage-slug {
  font-size: 12px;
  color: var(--text-muted);
  font-family: monospace;
  background: var(--bg-elevated);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.stage-badge {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 10px;
  font-weight: 600;
}

.stage-badge.idle { background: rgba(72,79,88,0.3); color: var(--text-muted); }
.stage-badge.running { background: var(--accent-dim); color: var(--accent); }
.stage-badge.completed { background: rgba(63,185,80,0.15); color: var(--success); }
.stage-badge.failed { background: rgba(248,81,73,0.15); color: var(--error); }

/* I/O blocks */
.io-block {
  margin-bottom: 16px;
}

.io-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.io-arrow {
  font-size: 10px;
}

.io-arrow.in { color: var(--accent); }
.io-arrow.out { color: var(--success); }

.io-code {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 12px;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre;
  margin: 0;
}

.io-empty {
  font-size: 13px;
  color: var(--text-muted);
  padding: 8px 0;
}

/* Running animation dots */
.io-running {
  display: flex;
  align-items: center;
  padding: 10px 0;
}

.run-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  margin-right: 4px;
  animation: bounce 1.2s infinite;
}

.run-dot:nth-child(2) { animation-delay: 0.2s; }
.run-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-5px); opacity: 1; }
}
</style>
