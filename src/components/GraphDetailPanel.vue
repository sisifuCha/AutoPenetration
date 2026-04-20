<template>
  <div class="detail-panel">
    <!-- Empty state -->
    <div v-if="!node" class="detail-empty">
      <div class="empty-icon">◈</div>
      <p>点击图谱中的节点</p>
      <p class="empty-sub">查看详情信息</p>
    </div>

    <!-- Node detail -->
    <template v-else>
      <div class="detail-header">
        <div class="header-top">
          <span class="node-type-badge" :class="node.type">
            {{ TYPE_LABELS[node.type] }}
          </span>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>
        <h3 class="node-title">{{ node.detail.title }}</h3>
        <p class="node-desc">{{ node.detail.description }}</p>
      </div>

      <!-- Risk level banner (if applicable) -->
      <div v-if="node.detail.riskLevel" class="risk-banner" :class="node.detail.riskLevel">
        <span class="risk-icon">{{ RISK_ICONS[node.detail.riskLevel] }}</span>
        <span class="risk-text">风险等级：{{ RISK_LABELS[node.detail.riskLevel] }}</span>
      </div>

      <div class="detail-body">

        <!-- Service info -->
        <div v-if="node.detail.service" class="detail-section">
          <div class="section-label">关联服务</div>
          <div class="section-value monospace">{{ node.detail.service }}</div>
        </div>

        <!-- Evidence summary -->
        <div v-if="node.detail.evidenceSummary" class="detail-section">
          <div class="section-label">证据摘要</div>
          <div class="section-value">{{ node.detail.evidenceSummary }}</div>
        </div>

        <!-- Request content -->
        <div v-if="node.detail.requestContent" class="detail-section">
          <div class="section-label">
            <span class="io-badge req">REQ</span>
            请求内容
          </div>
          <pre class="code-block">{{ node.detail.requestContent }}</pre>
        </div>

        <!-- Response excerpt -->
        <div v-if="node.detail.responseExcerpt" class="detail-section">
          <div class="section-label">
            <span class="io-badge res">RES</span>
            响应摘录
          </div>
          <pre class="code-block success">{{ node.detail.responseExcerpt }}</pre>
        </div>

        <!-- Remediation -->
        <div v-if="node.detail.remediation" class="detail-section remediation">
          <div class="section-label">🛠 修复建议</div>
          <div class="remediation-text">{{ node.detail.remediation }}</div>
        </div>

        <!-- Additional properties (anything extra not covered above) -->
        <div v-if="extraProps.length > 0" class="detail-section">
          <div class="section-label">属性</div>
          <div class="props-list">
            <div v-for="prop in extraProps" :key="prop.key" class="prop-row">
              <span class="prop-key">{{ prop.key }}</span>
              <span class="prop-val monospace">{{ prop.val }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GraphNode, GraphNodeType } from '@/types'

const props = defineProps<{
  node: GraphNode | null
}>()

const emit = defineEmits<{
  close: []
}>()

const TYPE_LABELS: Record<GraphNodeType, string> = {
  target: '目标主机',
  service: '服务',
  vulnerability: '漏洞',
  exploit_action: '利用动作',
  evidence: '证据',
  session: '会话'
}

const RISK_LABELS = {
  critical: 'Critical (严重)',
  high: 'High (高危)',
  medium: 'Medium (中危)',
  low: 'Low (低危)',
  info: 'Info (信息)'
}

const RISK_ICONS = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🟢',
  info: '🔵'
}

// Extract any additional detail props beyond the known fields
const KNOWN_KEYS = new Set([
  'title', 'description', 'riskLevel', 'service',
  'evidenceSummary', 'requestContent', 'responseExcerpt', 'remediation'
])

const extraProps = computed(() => {
  if (!props.node) return []
  return Object.entries(props.node.detail)
    .filter(([key, val]) => !KNOWN_KEYS.has(key) && val !== undefined && val !== null)
    .map(([key, val]) => ({ key, val: String(val) }))
})
</script>

<style scoped>
.detail-panel {
  height: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* ── Empty state ────────────────────────────────────────────────────────────── */
.detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  color: var(--text-muted);
  padding: 24px;
  text-align: center;
}

.empty-icon {
  font-size: 40px;
  opacity: 0.25;
  color: var(--accent);
}

.detail-empty p {
  font-size: 13px;
}

.empty-sub {
  font-size: 11px !important;
  color: var(--text-muted);
  opacity: 0.6;
}

/* ── Header ─────────────────────────────────────────────────────────────────── */
.detail-header {
  padding: 16px 16px 14px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.node-type-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  padding: 3px 9px;
  border-radius: 4px;
}

.node-type-badge.target        { background: rgba(245,158,11,0.15); color: #f59e0b; }
.node-type-badge.service       { background: rgba(59,130,246,0.15); color: #3b82f6; }
.node-type-badge.vulnerability { background: rgba(239,68,68,0.15);  color: #ef4444; }
.node-type-badge.exploit_action{ background: rgba(168,85,247,0.15); color: #a855f7; }
.node-type-badge.evidence      { background: var(--accent-dim);     color: var(--accent); }
.node-type-badge.session       { background: rgba(16,185,129,0.15); color: #10b981; }

.close-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 12px;
  padding: 4px 6px;
  border-radius: 4px;
  line-height: 1;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.node-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
  line-height: 1.4;
  word-break: break-all;
}

.node-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

/* ── Risk banner ────────────────────────────────────────────────────────────── */
.risk-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.risk-banner.critical { background: rgba(248,81,73,0.12); color: #f85149; border-bottom: 1px solid rgba(248,81,73,0.2); }
.risk-banner.high     { background: rgba(210,153,34,0.12); color: #d29922; border-bottom: 1px solid rgba(210,153,34,0.2); }
.risk-banner.medium   { background: rgba(251,191,36,0.10); color: #fbbf24; border-bottom: 1px solid rgba(251,191,36,0.2); }
.risk-banner.low      { background: rgba(63,185,80,0.10);  color: #3fb950; border-bottom: 1px solid rgba(63,185,80,0.2); }
.risk-banner.info     { background: rgba(88,166,255,0.10); color: #58a6ff; border-bottom: 1px solid rgba(88,166,255,0.2); }

/* ── Body ───────────────────────────────────────────────────────────────────── */
.detail-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.section-label {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.7px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-value {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.5;
}

.section-value.monospace {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--accent);
}

/* I/O badges */
.io-badge {
  display: inline-block;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 3px;
  letter-spacing: 0.5px;
}

.io-badge.req { background: rgba(168,85,247,0.2); color: #a855f7; }
.io-badge.res { background: rgba(63,185,80,0.2);  color: #3fb950; }

/* Code blocks */
.code-block {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 10px 12px;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 10.5px;
  color: var(--text-secondary);
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre;
  margin: 0;
  word-break: break-all;
}

.code-block.success {
  border-color: rgba(63, 185, 80, 0.25);
  color: #3fb950;
}

/* Remediation */
.remediation {
  background: rgba(210, 153, 34, 0.06);
  border: 1px solid rgba(210, 153, 34, 0.2);
  border-radius: 8px;
  padding: 12px;
}

.remediation-text {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.7;
}

/* Extra props */
.props-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.prop-row {
  display: flex;
  gap: 8px;
  font-size: 12px;
}

.prop-key {
  color: var(--text-muted);
  flex-shrink: 0;
  width: 80px;
}

.prop-val {
  color: var(--text-secondary);
  font-family: monospace;
  font-size: 11px;
  word-break: break-all;
}
</style>
